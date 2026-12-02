import React, { useState, useEffect, useCallback } from 'react';
import fineService from '../services/fine.service.js';
import PayFineModal from '../components/fine/PayFineModal.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { formatDate, formatCurrency } from '../utils/format.js';

export function FineListPage() {
  const toast = useToast();

  const [fines, setFines] = useState([]);
  const [summary, setSummary] = useState({
    totalPaid: 0,
    totalUnpaid: 0,
    totalFineRecords: 0,
    unpaidCount: 0,
    paidCount: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Pay modal state
  const [payingFine, setPayingFine] = useState(null);
  const [isSubmittingPay, setIsSubmittingPay] = useState(false);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await fineService.getSummary();
      setSummary(data);
    } catch (err) {
      console.error('Lỗi tải thống kê tiền phạt:', err);
    }
  }, []);

  const fetchFines = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      setErrorMsg('');

      const params = {
        page,
        limit: 10,
      };
      if (statusFilter) params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await fineService.getFines(params);
      setFines(res.fines || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Lỗi tải danh sách tiền phạt:', err);
      setErrorMsg(err.customMessage || 'Không thể tải danh sách tiền phạt.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    fetchFines(1);
    fetchSummary();
  }, [fetchFines, fetchSummary]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFines(1);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
  };

  const handlePageChange = (newPage) => {
    fetchFines(newPage);
  };

  // Pay Fine action
  const handleOpenPayModal = (fine) => {
    setPayingFine(fine);
  };

  const handleConfirmPay = async (paymentData) => {
    if (!payingFine) return;
    try {
      setIsSubmittingPay(true);
      setErrorMsg('');
      setSuccessMsg('');

      await fineService.payFine(payingFine.id, paymentData);
      const msg = `Thu tiền phạt thành công cho phiếu #${payingFine.borrowing_id} (${formatCurrency(payingFine.fine_amount)}).`;
      setSuccessMsg(msg);
      toast.success(msg);
      setPayingFine(null);

      // Refresh list and summary
      await fetchFines(pagination.page);
      await fetchSummary();
    } catch (err) {
      console.error('Lỗi khi thu tiền phạt:', err);
      const msg = err.customMessage || 'Không thể xác nhận thu tiền phạt.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmittingPay(false);
    }
  };

  return (
    <div className="fine-page">
      {/* Page Header */}
      <div className="page-header-box mb-4">
        <div>
          <h2 className="page-title" style={{ margin: 0 }}>Quản Lý Tiền Phạt Quá Hạn</h2>
          <p className="text-muted" style={{ margin: '4px 0 0 0' }}>
            Theo dõi nợ phạt trả muộn thiết bị phòng thực hành (10.000 ₫/ngày quá hạn/thiết bị) và ghi nhận thanh toán.
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        {/* Card 1: Total Paid */}
        <div
          className="card"
          style={{
            padding: '20px',
            borderLeft: '4px solid #16a34a',
            backgroundColor: '#f0fdf4',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#166534' }}>TỔNG TIỀN PHẠT ĐÃ THU</span>
            <span style={{ fontSize: '1.25rem' }}>💰</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#15803d', marginTop: '8px' }}>
            {formatCurrency(summary.totalPaid)}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#166534', marginTop: '4px' }}>
            Đã thu từ <strong>{summary.paidCount}</strong> phiếu phạt hoàn tất
          </div>
        </div>

        {/* Card 2: Total Unpaid */}
        <div
          className="card"
          style={{
            padding: '20px',
            borderLeft: '4px solid #ea580c',
            backgroundColor: '#fff7ed',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#9a3412' }}>TIỀN PHẠT ĐANG NỢ</span>
            <span style={{ fontSize: '1.25rem' }}>⏳</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#c2410c', marginTop: '8px' }}>
            {formatCurrency(summary.totalUnpaid)}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#9a3412', marginTop: '4px' }}>
            Còn <strong>{summary.unpaidCount}</strong> phiếu chưa thanh toán
          </div>
        </div>

        {/* Card 3: Total Records */}
        <div
          className="card"
          style={{
            padding: '20px',
            borderLeft: '4px solid #2563eb',
            backgroundColor: '#eff6ff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e40af' }}>TỔNG PHIẾU QUÁ HẠN</span>
            <span style={{ fontSize: '1.25rem' }}>📋</span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1d4ed8', marginTop: '8px' }}>
            {summary.totalFineRecords} <span style={{ fontSize: '1rem', fontWeight: 500 }}>phiếu</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#1e40af', marginTop: '4px' }}>
            Tỷ lệ đã thu: <strong>{summary.totalFineRecords > 0 ? Math.round((summary.paidCount / summary.totalFineRecords) * 100) : 0}%</strong>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="success-banner" role="status" style={{ marginBottom: '16px' }}>
          <span className="success-icon">
            <Icon name="check-circle" size={18} color="var(--color-success, #16a34a)" />
          </span>
          <p className="success-text">{successMsg}</p>
        </div>
      )}
      {errorMsg && <ErrorMessage message={errorMsg} />}

      {/* Filter and Search Bar */}
      <div className="card filter-card mb-4" style={{ padding: '16px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-group" style={{ flex: '1 1 250px' }}>
            <span className="search-icon">
              <Icon name="search" size={16} />
            </span>
            <input
              type="text"
              className="form-control search-input"
              placeholder="Tìm theo người mượn hoặc thiết bị..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '180px' }}>
            <select
              className="form-control select-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="UNPAID">Chưa thu phạt</option>
              <option value="PAID">Đã thu phạt</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-sm">
            <Icon name="search" size={14} style={{ marginRight: '4px' }} /> Tìm kiếm
          </button>

          {(searchTerm || statusFilter) && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleResetFilters}
            >
              Đặt lại
            </button>
          )}
        </form>
      </div>

      {/* Data Table */}
      {isLoading ? (
        <Loading text="Đang tải danh sách tiền phạt..." />
      ) : fines.length === 0 ? (
        <EmptyState
          icon="clipboard"
          title="Không tìm thấy bản ghi phạt"
          description="Hiện tại không có phiếu mượn nào vi phạm quá hạn khớp với bộ lọc."
        />
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ whiteSpace: 'nowrap' }}>Mã phiếu</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Người mượn</th>
                    <th>Thiết bị</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Số lượng</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Hạn trả</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Ngày trả</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Số ngày trễ</th>
                    <th style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>Tiền phạt</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Trạng thái</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Ngày thu</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {fines.map((f) => {
                    const isPaid = f.status === 'PAID';
                    return (
                      <tr key={f.id}>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono, monospace)', whiteSpace: 'nowrap' }}>
                          #{f.borrowing_id}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <strong>{f.borrower_name}</strong>
                        </td>
                        <td>
                          <span>{f.equipment_name}</span>
                          {f.equipment_code && (
                            <span className="text-muted" style={{ display: 'block', fontSize: '0.8rem' }}>
                              [{f.equipment_code}]
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{f.quantity}</td>
                        <td style={{ whiteSpace: 'nowrap', color: '#dc2626', fontWeight: 600 }}>
                          {formatDate(f.due_date)}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDate(f.returned_at)}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#dc2626' }}>
                          +{f.days_overdue} ngày
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '0.95rem', color: isPaid ? '#16a34a' : '#dc2626', whiteSpace: 'nowrap' }}>
                          {formatCurrency(f.fine_amount)}
                        </td>
                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          {isPaid ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                backgroundColor: '#dcfce7',
                                color: '#15803d',
                              }}
                            >
                              Đã thu ({f.payment_method === 'TRANSFER' ? 'CK' : 'Tiền mặt'})
                            </span>
                          ) : (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                backgroundColor: '#fee2e2',
                                color: '#b91c1c',
                              }}
                            >
                              Chưa thu
                            </span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap', fontSize: '0.85rem' }}>
                          {isPaid ? formatDate(f.paid_at) : '-'}
                        </td>
                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          {!isPaid ? (
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{
                                backgroundColor: '#16a34a',
                                color: '#fff',
                                borderColor: '#16a34a',
                                padding: '4px 12px',
                                fontWeight: 600,
                              }}
                              onClick={() => handleOpenPayModal(f)}
                              title="Thu tiền phạt cho phiếu này"
                            >
                              Thu tiền
                            </button>
                          ) : (
                            <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                              Hoàn tất
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card-footer p-3">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      )}

      {/* Pay Fine Modal */}
      <PayFineModal
        isOpen={Boolean(payingFine)}
        fine={payingFine}
        isLoading={isSubmittingPay}
        onConfirm={handleConfirmPay}
        onCancel={() => setPayingFine(null)}
      />
    </div>
  );
}

export default FineListPage;
