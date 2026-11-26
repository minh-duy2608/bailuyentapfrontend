import React from 'react';
import sampleProducts from '../data/sample.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  // 8 sản phẩm mẫu theo thứ tự ngày tạo mới nhất như trong desktop.png
  const products = [...sampleProducts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <main className="app-main">
      <div className="page-header">
        <h1 className="page-title">Sản phẩm</h1>
        <button type="button" className="btn-primary add-button" data-testid="add-button">
          Thêm sản phẩm
        </button>
      </div>

      <div className="table-card">
        <ProductTable products={products} />
      </div>
    </main>
  );
}
