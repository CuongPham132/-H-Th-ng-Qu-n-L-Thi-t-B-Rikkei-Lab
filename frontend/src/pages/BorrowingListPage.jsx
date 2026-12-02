import React, { useState, useEffect, useCallback } from 'react';
import borrowingService from '../services/borrowing.service.js';
import BorrowingFormModal from '../components/borrowing/BorrowingFormModal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { formatDate } from '../utils/format.js';
import { BORROWING_STATUSES } from '../utils/constants.js';

export function BorrowingListPage() {
  const toast = useToast();

  const [borrowings, setBorrowings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  // Return dialog state
  const [returningBorrowing, setReturningBorrowing] = useState(null);
  const [isReturning, setIsReturning] = useState(false);

  const fetchBorrowings = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      setErrorMsg('');

      const params = {
        page,
        limit: 10,
      };
      if (statusFilter) params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await borrowingService.getBorrowings(params);
      setBorrowings(res.borrowings || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Lỗi tải danh sách phiếu mượn:', err);
      setErrorMsg(err.customMessage || 'Không thể tải danh sách phiếu mượn.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    fetchBorrowings(1);
  }, [fetchBorrowings]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBorrowings(1);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
  };

  const handlePageChange = (newPage) => {
    fetchBorrowings(newPage);
  };

  // Create action
  const handleCreateSubmit = async (formData) => {
    try {
      setIsSubmittingCreate(true);
      setErrorMsg('');
      setSuccessMsg('');

      await borrowingService.createBorrowing(formData);
      const msg = `Tạo phiếu mượn cho "${formData.borrower_name}" thành công.`;
      setSuccessMsg(msg);
      toast.success(msg);
      setShowCreateModal(false);
      await fetchBorrowings(1);
    } catch (err) {
      console.error('Lỗi tạo phiếu mượn:', err);
      const msg = err.customMessage || 'Không thể tạo phiếu mượn.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmittingCreate(false);
    }
  };

  // Return action
  const handleOpenReturnDialog = (b) => {
    setReturningBorrowing(b);
  };

  const handleConfirmReturn = async () => {
    if (!returningBorrowing) return;
    try {
      setIsReturning(true);
      setErrorMsg('');
      setSuccessMsg('');

      await borrowingService.returnBorrowing(returningBorrowing.id);
      const msg = `Đã xác nhận trả thiết bị cho phiếu #${returningBorrowing.id}.`;
      setSuccessMsg(msg);
      toast.success(msg);
      setReturningBorrowing(null);
      await fetchBorrowings(pagination.page);
    } catch (err) {
      console.error('Lỗi khi trả thiết bị:', err);
      const msg = err.customMessage || 'Không thể cập nhật trạng thái trả thiết bị.';
      setErrorMsg(msg);
      toast.error(msg);
      setReturningBorrowing(null);
    } finally {
      setIsReturning(false);
    }
  };

  return (
    <div className="borrowing-page">
      {/* Page Header */}
      <div className="page-header-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="page-title" style={{ margin: 0 }}>Quản Lý Phiếu Mượn</h2>
          <p className="text-muted" style={{ margin: '4px 0 0 0' }}>
            Theo dõi tình trạng mượn trả thiết bị, hạn trả và xử lý hoàn trả nhanh chóng.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <Icon name="plus" size={14} style={{ marginRight: '6px' }} />
          Tạo phiếu mượn mới
        </button>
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
              placeholder="Tìm theo người mượn hoặc ghi chú..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '180px' }}>
            <select
              className="form-control select-control"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
              }}
            >
              {BORROWING_STATUSES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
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

      {/* Table Section */}
      {isLoading ? (
        <Loading text="Đang tải danh sách phiếu mượn..." />
      ) : borrowings.length === 0 ? (
        <EmptyState
          icon="clipboard"
          title="Không tìm thấy phiếu mượn"
          description="Chưa có phiếu mượn nào phù hợp với điều kiện tìm kiếm."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <Icon name="plus" size={14} style={{ marginRight: '6px' }} />
              Tạo phiếu mượn mới
            </button>
          }
        />
      ) : (
        <div className="card">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ whiteSpace: 'nowrap' }}>Mã phiếu</th>
                    <th>Thiết bị</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Người mượn</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Số lượng</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Ngày mượn</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Hạn trả</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Ngày trả</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Trạng thái</th>
                    <th>Ghi chú</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowings.map((b) => {
                    const isReturned = Boolean(b.returned_at);
                    return (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono, monospace)', whiteSpace: 'nowrap' }}>
                          #{b.id}
                        </td>
                        <td>
                          <strong>{b.equipment_name || 'Thiết bị #' + b.equipment_id}</strong>
                          {b.equipment_code && (
                            <span className="text-muted" style={{ display: 'block', fontSize: '0.8rem' }}>
                              [{b.equipment_code}]
                            </span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{b.borrower_name}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{b.quantity}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDate(b.borrowed_at)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: b.status === 'overdue' ? 700 : 400, color: b.status === 'overdue' ? '#dc2626' : 'inherit' }}>
                            {formatDate(b.due_date)}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDate(b.returned_at)}</td>
                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <StatusBadge status={b.status} />
                        </td>
                        <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {b.note || '-'}
                        </td>
                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          {!isReturned ? (
                            <button
                              type="button"
                              className="btn btn-outline-success btn-sm"
                              onClick={() => handleOpenReturnDialog(b)}
                              title="Xác nhận trả thiết bị"
                            >
                              Trả
                            </button>
                          ) : (
                            <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                              Đã trả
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

      {/* Create Borrowing Modal */}
      <BorrowingFormModal
        isOpen={showCreateModal}
        isLoading={isSubmittingCreate}
        onSubmit={handleCreateSubmit}
        onCancel={() => setShowCreateModal(false)}
      />

      {/* Confirm Return Dialog */}
      <ConfirmDialog
        isOpen={Boolean(returningBorrowing)}
        title="Xác nhận trả thiết bị"
        message={
          returningBorrowing
            ? `Xác nhận người mượn "${returningBorrowing.borrower_name}" đã hoàn trả thiết bị "${returningBorrowing.equipment_name || ''}" (Số lượng: ${returningBorrowing.quantity})?`
            : ''
        }
        confirmText="Xác nhận đã trả"
        confirmVariant="primary"
        isLoading={isReturning}
        onConfirm={handleConfirmReturn}
        onCancel={() => setReturningBorrowing(null)}
      />
    </div>
  );
}

export default BorrowingListPage;
