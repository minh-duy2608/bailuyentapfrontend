import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../api/axiosClient.js';

export default function ProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: 0,
    status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Tải danh sách danh mục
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

  // Nếu là chế độ sửa, tải thông tin sản phẩm
  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await api.get(`/products/${id}`);
        if (active) {
          setForm({
            name: res.data.name ?? '',
            sku: res.data.sku ?? '',
            category: res.data.category ?? '',
            price: res.data.price ?? '',
            stock: res.data.stock ?? 0,
            status: res.data.status ?? 'active',
          });
        }
      } catch (err) {
        if (active) {
          if (err.response?.status === 404) {
            setNotFound(true);
          } else {
            setServerError(err.response?.data?.message || err.message || 'Lỗi tải dữ liệu');
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Xoá lỗi trường khi người dùng sửa
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = () => {
    const errs = {};
    const trimmedName = (form.name || '').trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      errs.name = 'Tên sản phẩm bắt buộc, từ 3 đến 100 ký tự';
    }

    const trimmedSku = (form.sku || '').trim();
    const SKU_RE = /^[A-Z]{3}-\d{4}$/;
    if (!trimmedSku || !SKU_RE.test(trimmedSku)) {
      errs.sku = 'SKU bắt buộc, đúng định dạng ABC-1234';
    }

    if (!form.category) {
      errs.category = 'Vui lòng chọn danh mục';
    }

    const numPrice = Number(form.price);
    if (form.price === '' || form.price === null || isNaN(numPrice) || numPrice <= 0) {
      errs.price = 'Giá phải là số lớn hơn 0';
    }

    const numStock = Number(form.stock);
    if (
      form.stock === '' ||
      form.stock === null ||
      isNaN(numStock) ||
      !Number.isInteger(numStock) ||
      numStock < 0
    ) {
      errs.stock = 'Tồn kho phải là số nguyên không âm';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status || 'active',
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        navigate('/products', { state: { toast: 'Đã cập nhật sản phẩm' } });
      } else {
        await api.post('/products', payload);
        navigate('/products', { state: { toast: 'Đã thêm sản phẩm' } });
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setErrors((prev) => ({
          ...prev,
          sku: err.response?.data?.message || 'SKU đã tồn tại',
        }));
      } else {
        setServerError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="app-main">
        <div className="loading" data-testid="loading">
          Đang tải dữ liệu...
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="app-main">
        <div className="error-message" data-testid="not-found">
          <p>Không tìm thấy sản phẩm</p>
          <Link to="/products" className="btn-secondary">
            Quay lại danh sách
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="app-main">
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}</h1>
      </div>

      <div className="form-card">
        {serverError && (
          <div className="error-message" data-testid="server-error">
            {serverError}
          </div>
        )}

        <form className="product-form" data-testid="product-form" onSubmit={handleSubmit}>
          {/* Tên sản phẩm */}
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Tên sản phẩm *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className="form-input"
              data-testid="field-name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nhập tên sản phẩm"
            />
            {errors.name && (
              <div
                className="field-error field-error-name"
                data-testid="field-error-name"
              >
                {errors.name}
              </div>
            )}
          </div>

          {/* SKU */}
          <div className="form-group">
            <label htmlFor="sku" className="form-label">
              Mã SKU * (Ví dụ: ABC-1234)
            </label>
            <input
              id="sku"
              name="sku"
              type="text"
              className="form-input"
              data-testid="field-sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="ABC-1234"
            />
            {errors.sku && (
              <div
                className="field-error field-error-sku"
                data-testid="field-error-sku"
              >
                {errors.sku}
              </div>
            )}
          </div>

          {/* Danh mục */}
          <div className="form-group">
            <label htmlFor="category" className="form-label">
              Danh mục *
            </label>
            <select
              id="category"
              name="category"
              className="form-select"
              data-testid="field-category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <div
                className="field-error field-error-category"
                data-testid="field-error-category"
              >
                {errors.category}
              </div>
            )}
          </div>

          {/* Giá */}
          <div className="form-group">
            <label htmlFor="price" className="form-label">
              Giá (₫) *
            </label>
            <input
              id="price"
              name="price"
              type="number"
              className="form-input"
              data-testid="field-price"
              value={form.price}
              onChange={handleChange}
              placeholder="Nhập giá lớn hơn 0"
            />
            {errors.price && (
              <div
                className="field-error field-error-price"
                data-testid="field-error-price"
              >
                {errors.price}
              </div>
            )}
          </div>

          {/* Tồn kho */}
          <div className="form-group">
            <label htmlFor="stock" className="form-label">
              Tồn kho *
            </label>
            <input
              id="stock"
              name="stock"
              type="number"
              className="form-input"
              data-testid="field-stock"
              value={form.stock}
              onChange={handleChange}
              placeholder="Nhập số lượng tồn kho"
            />
            {errors.stock && (
              <div
                className="field-error field-error-stock"
                data-testid="field-error-stock"
              >
                {errors.stock}
              </div>
            )}
          </div>

          {/* Trạng thái */}
          <div className="form-group">
            <label htmlFor="status" className="form-label">
              Trạng thái
            </label>
            <select
              id="status"
              name="status"
              className="form-select"
              data-testid="field-status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
          </div>

          {/* Nút hành động */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary submit-button"
              data-testid="submit-button"
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu'}
            </button>
            <Link to="/products" className="btn-secondary">
              Huỷ
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
