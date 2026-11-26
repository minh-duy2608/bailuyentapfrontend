// Hook tải danh sách sản phẩm đã sửa theo Mục 4.3.4 (có AbortController để huỷ request cũ khi tham số đổi)
import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Chuẩn hoá các giá trị tham số
  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const category = params.category || '';
  const status = params.status || '';
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 10;
  const refreshKey = params.refreshKey || 0;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      // Chuẩn bị query params gửi lên API
      const queryParams = {
        page,
        limit,
      };
      if (q) queryParams.q = q;
      if (category) queryParams.category = category;
      if (status) queryParams.status = status;

      try {
        const res = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });

        setData(res.data.data || []);
        setTotal(res.data.total || 0);
      } catch (err) {
        // Nếu lỗi do chính AbortController huỷ request thì bỏ qua
        if (
          axios.isCancel(err) ||
          err.name === 'CanceledError' ||
          err.name === 'AbortError' ||
          err.code === 'ERR_CANCELED'
        ) {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Lỗi tải danh sách sản phẩm');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      // Huỷ request đang chạy khi tham số đổi hoặc component unmount
      controller.abort();
    };
  }, [q, category, status, page, limit, refreshKey]);

  return { data, total, loading, error, setData, setTotal };
}
