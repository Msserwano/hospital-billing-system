import React from 'react';
import { Card, CardContent, Box, Typography, Avatar } from '@mui/material';

interface StatsCardProps {
  title: string;
  value: string;
  trend: number;
  icon: React.ReactNode;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, trend, icon, color }) => {
  const isPositive = trend >= 0;

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              backgroundColor: `${color}15`,
              color: color,
              borderRadius: 3,
            }}
          >
            {icon}
          </Avatar>
          <Typography
            variant="body2"
            sx={{
              color: isPositive ? 'success.main' : 'error.main',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            {isPositive ? '+' : ''}{trend}%
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ mt: 2, mb: 0.5, color: 'text.secondary' }}>
          {title}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
