import React from 'react';
import { Chip } from '@mui/material';

interface StatusChipProps {
  status: string;
  size?: 'small' | 'medium';
}

const getStatusColor = (status: string): { bg: string; color: string } => {
  switch (status.toLowerCase()) {
    case 'paid':
    case 'completed':
    case 'active':
      return { bg: '#E8F8ED', color: '#2DC653' };
    case 'pending':
    case 'scheduled':
      return { bg: '#FFF3E0', color: '#F77F00' };
    case 'overdue':
    case 'cancelled':
    case 'failed':
      return { bg: '#FDE8EB', color: '#EF233C' };
    case 'partially paid':
    case 'no show':
      return { bg: '#E8ECFD', color: '#4361EE' };
    default:
      return { bg: '#F3F4F6', color: '#6B7280' };
  }
};

const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'small' }) => {
  const { bg, color } = getStatusColor(status);

  return (
    <Chip
      label={status}
      size={size}
      sx={{
        backgroundColor: bg,
        color: color,
        fontWeight: 600,
        border: 'none',
        '& .MuiChip-label': {
          px: 1.5,
        },
      }}
    />
  );
};

export default StatusChip;
