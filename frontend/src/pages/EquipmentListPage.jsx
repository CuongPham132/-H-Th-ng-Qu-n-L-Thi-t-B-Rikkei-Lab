import React, { useState, useEffect, useCallback } from 'react';
import equipmentService from '../services/equipment.service.js';
import EquipmentFormModal from '../components/equipment/EquipmentFormModal.jsx';
import EquipmentDetailModal from '../components/equipment/EquipmentDetailModal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Loading from '../components/common/Loading.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Icon from '../components/common/Icon.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { formatDate } from '../utils/format.js';
import { EQUIPMENT_CATEGORIES } from '../utils/constants.js';

export function EquipmentListPage() {
  const toast = useToast();

  const [equipments, setEquipments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modals state
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailEquipmentId, setDetailEquipmentId] = useState(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingEquipment, setDeletingEquipment] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchEquipments = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      setErrorMsg('');

      const params = {
        page,
        limit: 10,
      };
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (categoryFilter.trim()) params.category = categoryFilter.trim();

      const res = await equipmentService.getEquipments(params);
      setEquipments(res.equipments || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Lỗi tải danh sách thiết bị:', err);
      setErrorMsg(err.customMessage || 'Không thể tải danh sách thiết bị.');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, categoryFilter]);

  useEffect(() => {
    fetchEquipments(1);
  }, [fetchEquipments]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEquipments(1);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
  };

  const handlePageChange = (newPage) => {
    fetchEquipments(newPage);
  };

  // Add / Edit actions
  const handleOpenAddModal = () => {
    setEditingEquipment(null);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (eq) => {
    setEditingEquipment(eq);
    setShowFormModal(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      setIsSubmittingForm(true);
      setErrorMsg('');
      setSuccessMsg('');

      if (editingEquipment) {
        await equipmentService.updateEquipment(editingEquipment.id, formData);
        const msg = `Cập nhật thiết bị "${editingEquipment.code}" thành công.`;
        setSuccessMsg(msg);
        toast.success(msg);
      } else {
        await equipmentService.createEquipment(formData);
        const msg = `Thêm mới thiết bị "${formData.code}" thành công.`;
        setSuccessMsg(msg);
        toast.success(msg);
      }

      setShowFormModal(false);
      setEditingEquipment(null);
      await fetchEquipments(pagination.page);
    } catch (err) {
      console.error('Lỗi lưu thiết bị:', err);
      const msg = err.customMessage || 'Không thể lưu thông tin thiết bị.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // Detail action
  const handleOpenDetailModal = (eq) => {
    setDetailEquipmentId(eq.id);
    setShowDetailModal(true);
  };

  // Delete action
  const handleOpenDeleteDialog = (eq) => {
    setDeletingEquipment(eq);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingEquipment) return;
    try {
      setIsDeleting(true);
      setErrorMsg('');
      setSuccessMsg('');

      await equipmentService.deleteEquipment(deletingEquipment.id);
      const msg = `Xóa thiết bị "${deletingEquipment.code} - ${deletingEquipment.name}" thành công.`;
      setSuccessMsg(msg);
      toast.success(msg);
      setShowDeleteDialog(false);
      setDeletingEquipment(null);

      // Reload page (if current page becomes empty, jump back 1 page)
      const targetPage = equipments.length === 1 && pagination.page > 1 ? pagination.page - 1 : pagination.page;
      await fetchEquipments(targetPage);
    } catch (err) {
      console.error('Lỗi xóa thiết bị:', err);
      const msg = err.customMessage || 'Không thể xóa thiết bị.';
      setErrorMsg(msg);
      toast.error(msg);
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="equipment-page">
      {/* Page Header */}
      <div className="page-header-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="page-title" style={{ margin: 0 }}>Quản Lý Thiết Bị</h2>
          <p className="text-muted" style={{ margin: '4px 0 0 0' }}>
            Tra cứu, cập nhật thông tin và theo dõi số lượng tồn kho khả dụng phòng thực hành.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleOpenAddModal}
        >
          <Icon name="plus" size={14} style={{ marginRight: '6px' }} />
          Thêm thiết bị mới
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

      {/* Filters & Search Bar */}
      <div className="card filter-card mb-4" style={{ padding: '16px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-group" style={{ flex: '1 1 250px' }}>
            <span className="search-icon">
              <Icon name="search" size={16} />
            </span>
            <input
              type="text"
              className="form-control search-input"
              placeholder="Tìm theo mã hoặc tên thiết bị..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '180px' }}>
            <select
              className="form-control select-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">Tất cả loại thiết bị</option>
              {EQUIPMENT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-sm">
            <Icon name="search" size={14} style={{ marginRight: '4px' }} /> Tìm kiếm
          </button>

          {(searchTerm || categoryFilter) && (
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
        <Loading text="Đang tải danh sách thiết bị..." />
      ) : equipments.length === 0 ? (
        <EmptyState
          icon="box"
          title="Không tìm thấy thiết bị"
          description="Chưa có thiết bị nào phù hợp với bộ lọc tìm kiếm hiện tại."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleOpenAddModal}
            >
              <Icon name="plus" size={14} style={{ marginRight: '6px' }} />
              Thêm thiết bị mới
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
                    <th style={{ whiteSpace: 'nowrap' }}>Mã thiết bị</th>
                    <th>Tên thiết bị</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Loại</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Tổng số lượng</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Số lượng còn</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Ngày tạo</th>
                    <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {equipments.map((eq) => {
                    const isOutOfStock = Number(eq.available_quantity) <= 0;
                    return (
                      <tr key={eq.id}>
                        <td style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {eq.code}
                        </td>
                        <td>
                          <strong>{eq.name}</strong>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <StatusBadge status={eq.category} type="category" />
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>
                          {eq.total_quantity}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 700 }}>
                          <span
                            style={{
                              color: isOutOfStock ? '#dc2626' : '#16a34a',
                              backgroundColor: isOutOfStock ? '#fee2e2' : '#dcfce7',
                              padding: '2px 8px',
                              borderRadius: '4px',
                            }}
                          >
                            {eq.available_quantity}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDate(eq.created_at)}</td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleOpenDetailModal(eq)}
                              title="Xem chi tiết & lịch sử mượn"
                            >
                              Chi tiết
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleOpenEditModal(eq)}
                              title="Chỉnh sửa thông tin"
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleOpenDeleteDialog(eq)}
                              title="Xóa thiết bị"
                            >
                              Xóa
                            </button>
                          </div>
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

      {/* Add / Edit Modal */}
      <EquipmentFormModal
        isOpen={showFormModal}
        equipment={editingEquipment}
        isLoading={isSubmittingForm}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setShowFormModal(false);
          setEditingEquipment(null);
        }}
      />

      {/* Detail Modal */}
      <EquipmentDetailModal
        isOpen={showDetailModal}
        equipmentId={detailEquipmentId}
        onClose={() => {
          setShowDetailModal(false);
          setDetailEquipmentId(null);
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Xác nhận xóa thiết bị"
        message={
          deletingEquipment
            ? `Bạn có chắc chắn muốn xóa thiết bị "${deletingEquipment.code} - ${deletingEquipment.name}"? Thao tác này không thể hoàn tác.`
            : ''
        }
        confirmText="Xác nhận xóa"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setShowDeleteDialog(false);
          setDeletingEquipment(null);
        }}
      />
    </div>
  );
}

export default EquipmentListPage;
