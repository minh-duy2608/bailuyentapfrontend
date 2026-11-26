import React from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';
import { formatPrice } from '../utils/format.js';

export default function ProductRow({ product, onEdit, onDelete, categoryMap }) {
  const navigate = useNavigate();

  const getCategoryName = (cat) => {
    if (categoryMap && categoryMap[cat]) return categoryMap[cat];
    if (categoryNames && categoryNames[cat]) return categoryNames[cat];
    return cat;
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(product);
    } else {
      navigate(`/products/${product.id}/edit`);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(product);
    }
  };

  const isOutOfStock = Number(product.stock) === 0;

  return (
    <tr className="product-row" data-testid="product-row">
      <td data-label="Tên" className="col-name">
        <span className="product-name">{product.name}</span>
      </td>
      <td data-label="SKU" className="col-sku">
        <span className="product-sku">{product.sku}</span>
      </td>
      <td data-label="Danh mục" className="col-category">
        <span>{getCategoryName(product.category)}</span>
      </td>
      <td data-label="Giá" className="col-price">
        <span>{formatPrice(product.price)}</span>
      </td>
      <td data-label="Tồn kho" className="col-stock">
        {isOutOfStock ? (
          <span className="out-of-stock" style={{ color: '#dc2626', fontWeight: 600 }}>
            Hết hàng
          </span>
        ) : (
          <span>{product.stock}</span>
        )}
      </td>
      <td data-label="Trạng thái" className="col-status">
        <span
          data-testid="product-status"
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
        >
          {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="col-actions">
        <div className="action-buttons">
          <button
            type="button"
            className="btn-edit edit-button"
            data-testid="edit-button"
            onClick={handleEdit}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-delete delete-button"
            data-testid="delete-button"
            onClick={handleDelete}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
