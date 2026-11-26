import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc các giá trị từ URL searchParams
  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const currentPage = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  // State cục bộ cho ô tìm kiếm để debounce
  const [searchInput, setSearchInput] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Đồng bộ ô tìm kiếm khi URL thay đổi (ví dụ: Back/Forward)
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Debounce 400ms: chỉ cập nhật URL search param khi ngừng gõ 400ms
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== urlQ) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) {
            next.set('q', trimmed);
          } else {
            next.delete('q');
          }
          // Đổi từ khoá thì quay về trang 1
          next.set('page', '1');
          return next;
        });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, urlQ, setSearchParams]);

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
    let active = true;
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (active) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Lỗi tải danh mục:', err);
      }
    }
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const categoryMap = categories.reduce((acc, c) => {
    acc[c.id] = c.name;
    return acc;
  }, {});

  // Sử dụng custom hook useProductSearch đã được sửa (Mục 4.3.4c)
  const {
    data: products,
    total,
    loading,
    error: errorMessage,
    setData: setProducts,
    setTotal,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: currentPage,
    limit: 10,
    refreshKey,
  });

  // Tính tổng số trang (10 sản phẩm mỗi trang, tối thiểu 1 trang)
  const totalPages = Math.max(1, Math.ceil(total / 10));

  // Xử lý thay đổi danh mục (quay về trang 1)
  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set('category', val);
      } else {
        next.delete('category');
      }
      next.set('page', '1');
      return next;
    });
  };

  // Xử lý thay đổi trạng thái (quay về trang 1)
  const handleStatusChange = (e) => {
    const val = e.target.value;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set('status', val);
      } else {
        next.delete('status');
      }
      next.set('page', '1');
      return next;
    });
  };

  // Xử lý chuyển trang
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(newPage));
      return next;
    });
  };

  // Xử lý xoá sản phẩm
  const handleConfirmDelete = async () => {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setTotal((prev) => Math.max(0, prev - 1));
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

      {/* Toolbar tìm kiếm và lọc */}
      <div className="toolbar">
        {/* Ô tìm kiếm */}
        <input
          type="text"
          className="search-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        {/* Lọc danh mục */}
        <select
          className="category-filter"
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Lọc trạng thái */}
        <select
          className="status-filter"
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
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
            onClick={() => setRefreshKey((k) => k + 1)}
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
        <>
          <div className="table-card">
            <ProductTable
              products={products}
              onEdit={(p) => navigate(`/products/${p.id}/edit`)}
              onDelete={(p) => setProductToDelete(p)}
              categoryMap={categoryMap}
            />
          </div>

          {/* Phân trang */}
          <div className="pagination">
            <button
              type="button"
              className="page-btn page-prev"
              data-testid="page-prev"
              disabled={currentPage <= 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              Trang trước
            </button>
            <span className="page-current" data-testid="page-current">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              className="page-btn page-next"
              data-testid="page-next"
              disabled={currentPage >= totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Trang sau
            </button>
          </div>
        </>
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
