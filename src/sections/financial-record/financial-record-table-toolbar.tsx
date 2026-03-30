import Toolbar from '@mui/material/Toolbar';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';

type FinancialRecordTableToolbarProps = {
  filterName: string;
  filterMonth: number;
  filterYear: number;
  onFilterName: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onFilterMonth: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onFilterYear: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

const monthOptions = [
  { value: 1, label: 'Janeiro' },
  { value: 2, label: 'Fevereiro' },
  { value: 3, label: 'Marco' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Maio' },
  { value: 6, label: 'Junho' },
  { value: 7, label: 'Julho' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Setembro' },
  { value: 10, label: 'Outubro' },
  { value: 11, label: 'Novembro' },
  { value: 12, label: 'Dezembro' },
];

const currentYear = new Date().getUTCFullYear();
const yearOptions = Array.from({ length: 6 }).map((_, idx) => currentYear - idx);

export function FinancialRecordTableToolbar({
  filterName,
  filterMonth,
  filterYear,
  onFilterName,
  onFilterMonth,
  onFilterYear,
}: FinancialRecordTableToolbarProps) {
  return (
    <Toolbar
      sx={{
        gap: 2,
        py: 3,
        px: 3,
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
      }}
    >
      <OutlinedInput
        fullWidth
        value={filterName}
        onChange={onFilterName}
        placeholder="Buscar por titulo ou descricao..."
        startAdornment={
          <InputAdornment position="start">
            <Iconify width={20} icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
          </InputAdornment>
        }
        sx={{ maxWidth: 360 }}
      />

      <TextField
        select
        label="Mes"
        value={filterMonth}
        onChange={onFilterMonth}
        sx={{ minWidth: 180 }}
      >
        {monthOptions.map((month) => (
          <MenuItem key={month.value} value={month.value}>
            {month.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Ano"
        value={filterYear}
        onChange={onFilterYear}
        sx={{ minWidth: 140 }}
      >
        {yearOptions.map((year) => (
          <MenuItem key={year} value={year}>
            {year}
          </MenuItem>
        ))}
      </TextField>
    </Toolbar>
  );
}
