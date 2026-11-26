import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [toast, setToast] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Nhận thông báo toast từ trang chuyển tới (thêm / sửa)
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      window.history.replaceState({}, document.title);
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  // Tải danh mục từ API
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Lỗi tải danh mục:', err);
      }
    }
    loadCategories();
  }, []);

  const categoryMap = categories.reduce((acc, c) => {
    acc[c.id] = c.name;
    return acc;
  }, {});

  // Tải danh sách sản phẩm từ API
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await api.get('/products', {
        params: { page: 1, limit: 10 },
      });
      setProducts(res.data.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Lỗi tải danh sách sản phẩm';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Xoá sản phẩm
  const handleConfirmDelete = async () => {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setToast('Đã xoá sản phẩm');
      setProductToDelete(null);
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi xoá');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="app-main">
      {/* Toast thông báo */}
      {toast && (
        <div className="toast-container">
          <div className="toast" data-testid="toast">
            {toast}
          </div>
        </div>
      )}

      {/* Header trang */}
      <div className="page-header">
        <h1 className="page-title">Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary add-button"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {/* Trạng thái Đang tải */}
      {loading && (
        <div className="loading" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {/* Trạng thái Báo lỗi */}
      {!loading && errorMessage && (
        <div className="error-message" data-testid="error-message">
          <p>{errorMessage}</p>
          <button
            type="button"
            className="retry-button"
            data-testid="retry-button"
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Trạng thái Rỗng */}
      {!loading && !errorMessage && products.length === 0 && (
        <div className="empty-state" data-testid="empty-state">
          Không có sản phẩm nào
        </div>
      )}

      {/* Bảng sản phẩm */}
      {!loading && !errorMessage && products.length > 0 && (
        <div className="table-card">
          <ProductTable
            products={products}
            onEdit={(p) => navigate(`/products/${p.id}/edit`)}
            onDelete={(p) => setProductToDelete(p)}
            categoryMap={categoryMap}
          />
        </div>
      )}

      {/* Hộp thoại xác nhận xoá tự làm (confirm-dialog) */}
      {productToDelete && (
        <div className="modal-overlay">
          <div className="confirm-dialog" data-testid="confirm-dialog">
            <h3 className="dialog-title">Xác nhận xoá sản phẩm</h3>
            <p className="dialog-body">
              Bạn có chắc chắn muốn xoá sản phẩm "<strong>{productToDelete.name}</strong>" (Mã:{' '}
              {productToDelete.sku}) không?
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="confirm-no"
                data-testid="confirm-no"
                onClick={() => setProductToDelete(null)}
                disabled={deleting}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="confirm-yes"
                data-testid="confirm-yes"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
