import Box from '@mui/material/Box';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableSortLabel from '@mui/material/TableSortLabel';

import { visuallyHidden } from 'src/sections/user/utils';

type FinancialRecordTableHeadProps = {
  orderBy: string;
  order: 'asc' | 'desc';
  onSort: (id: string) => void;
  numSelected: number;
  rowCount: number;
  onSelectAll: () => void;
};

const headLabel = [
  { id: 'title', label: 'Titulo', sortable: true },
  { id: 'amount', label: 'Valor', sortable: true },
  { id: 'date', label: 'Data', sortable: true },
  { id: 'expireAt', label: 'Vencimento', sortable: true },
  { id: 'status', label: 'Status', sortable: false },
  { id: 'installmentNumber', label: 'Parcela', sortable: true },
  { id: 'actions', label: '', sortable: false },
];

export function FinancialRecordTableHead({
  order,
  orderBy,
  onSort,
  numSelected,
  rowCount,
  onSelectAll,
}: FinancialRecordTableHeadProps) {
  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAll}
          />
        </TableCell>

        {headLabel.map((headCell) => (
          <TableCell
            key={headCell.id}
            sortDirection={orderBy === headCell.id ? order : false}
            align={headCell.id === 'actions' ? 'right' : 'left'}
          >
            {headCell.sortable ? (
              <TableSortLabel
                hideSortIcon
                active={orderBy === headCell.id}
                direction={orderBy === headCell.id ? order : 'asc'}
                onClick={() => onSort(headCell.id)}
              >
                {headCell.label}
                {orderBy === headCell.id ? (
                  <Box sx={{ ...visuallyHidden }}>
                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                  </Box>
                ) : null}
              </TableSortLabel>
            ) : (
              headCell.label
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}
