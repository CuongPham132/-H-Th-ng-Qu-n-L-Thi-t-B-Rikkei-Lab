import React, { useState, useEffect } from 'react';
import equipmentService from '../../services/equipment.service.js';
import StatusBadge from '../common/StatusBadge.jsx';
import Loading from '../common/Loading.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import { formatDate } from '../../utils/format.js';
import { CATEGORY_LABELS } from '../../utils/constants.js';

export function EquipmentDetailModal({
  isOpen,
  equipmentId,
  onClose,
}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !equipmentId) return;

    let isMounted = true;
    async function loadDetail() {
      try {
        setIsLoading(true);
        setErrorMsg('');
        const res = await equipmentService.getEquipmentById(equipmentId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err.customMessage || 'Không thể tải thông tin chi tiết thiết bị.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadDetail();
    return () => {
      isMounted = false;
    };
  }, [isOpen, equipmentId]);

  if (!isOpen) return null;

  const currentlyBorrowed = data ? (data.total_quantity - data.available_quantity) : 0;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card" style={{ maxWidth: '750px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header">
          <h3 className="modal-title">
            Chi Tiết Thiết Bị {data?.code ? `[${data.code}]` : ''}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            &times;
          </button>
        </div>

        <div className="modal-body" style={{ overflowY: 'auto', flex: 1 }}>
          {isLoading ? (
            <Loading text="Đang tải chi tiết thiết bị..." />
          ) : errorMsg ? (
            <ErrorMessage message={errorMsg} />
          ) : data ? (
            <div>
              {/* Info summary */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '12px',
                  marginBottom: '20px',
                  backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border, #e2e8f0)',
                }}
              >
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Mã thiết bị</span>
                  <strong style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '1rem' }}>{data.code}</strong>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Tên thiết bị</span>
                  <strong style={{ fontSize: '1rem' }}>{data.name}</strong>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Loại</span>
                  <div>
                    <StatusBadge status={data.category} type="category" />
                  </div>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Tổng số lượng</span>
                  <strong style={{ fontSize: '1.1rem' }}>{data.total_quantity}</strong>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Đang mượn</span>
                  <strong style={{ color: '#d97706', fontSize: '1.1rem' }}>{currentlyBorrowed}</strong>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Số lượng còn</span>
                  <strong style={{ color: '#16a34a', fontSize: '1.1rem' }}>{data.available_quantity}</strong>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', display: 'block' }}>Ngày tạo</span>
                  <span>{formatDate(data.created_at)}</span>
                </div>
              </div>

              {/* Borrowings history */}
              <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '10px' }}>
                Lịch sử mượn trả ({data.borrowings?.length || 0})
              </h4>
              {(!data.borrowings || data.borrowings.length === 0) ? (
                <p className="text-muted" style={{ fontStyle: 'italic' }}>
                  Chưa có phiếu mượn nào cho thiết bị này.
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="data-table" style={{ fontSize: '0.875rem' }}>
                    <thead>
                      <tr>
                        <th>Mã phiếu</th>
                        <th>Người mượn</th>
                        <th style={{ textAlign: 'center' }}>Số lượng</th>
                        <th>Ngày mượn</th>
                        <th>Hạn trả</th>
                        <th>Ngày trả</th>
                        <th style={{ textAlign: 'center' }}>Trạng thái</th>
                        <th>Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.borrowings.map((b) => (
                        <tr key={b.id}>
                          <td style={{ fontWeight: 600 }}>#{b.id}</td>
                          <td>{b.borrower_name}</td>
                          <td style={{ textAlign: 'center', fontWeight: 600 }}>{b.quantity}</td>
                          <td>{formatDate(b.borrowed_at)}</td>
                          <td>{formatDate(b.due_date)}</td>
                          <td>{formatDate(b.returned_at)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <StatusBadge status={b.status} />
                          </td>
                          <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {b.note || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

export default EquipmentDetailModal;
