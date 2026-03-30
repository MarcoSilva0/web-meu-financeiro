import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { fDateUTC } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';
import { type FinancialRecord } from 'src/utils/finance-api';

import { Iconify } from 'src/components/iconify';

type FinancialRecordTableRowProps = {
  row: FinancialRecord;
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (paid: boolean) => void;
  onEdit: () => void;
};

export function FinancialRecordTableRow({
  row,
  selected,
  onSelect,
  onStatusChange,
  onEdit,
}: FinancialRecordTableRowProps) {
  return (
    <TableRow hover selected={selected}>
      <TableCell padding="checkbox">
        <Checkbox checked={selected} onChange={onSelect} />
      </TableCell>

      <TableCell>{row.title}</TableCell>

      <TableCell>{fCurrency(row.amount, { currency: 'BRL' })}</TableCell>

      <TableCell>{fDateUTC(row.date, 'DD/MM/YYYY')}</TableCell>

      <TableCell>{row.expireAt ? fDateUTC(row.expireAt, 'DD/MM/YYYY') : '-'}</TableCell>

      <TableCell>
        <Select
          size="small"
          value={row.paid ? 'paid' : 'pending'}
          onChange={(e) => onStatusChange(e.target.value === 'paid')}
          onClick={(e) => e.stopPropagation()}
          sx={{ minWidth: 120 }}
          color={row.paid ? 'success' : 'warning'}
        >
          <MenuItem value="paid">Pago</MenuItem>
          <MenuItem value="pending">Pendente</MenuItem>
        </Select>
      </TableCell>

      <TableCell>
        {row.installmentNumber}/{row.installmentsTotal}
      </TableCell>

      <TableCell align="right">
        <IconButton onClick={onEdit}>
          <Iconify icon="solar:pen-bold" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
}
