import { useSearchParams } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Toolbar from '@mui/material/Toolbar';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { useRouter } from 'src/routes/hooks';

import { financeAPI } from 'src/utils/finance-api';
import { type FinancialRecord, type FinancialRecordType } from 'src/utils/finance-api';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

import { emptyRows } from 'src/sections/user/utils';
import { TableNoData } from 'src/sections/user/table-no-data';
import { TableEmptyRows } from 'src/sections/user/table-empty-rows';

import { FinancialRecordTableRow } from '../financial-record-table-row';
import { FinancialRecordTableHead } from '../financial-record-table-head';
import { FinancialRecordTableToolbar } from '../financial-record-table-toolbar';

type FinancialRecordsViewProps = {
  type: FinancialRecordType;
  title: string;
  addButtonLabel: string;
  addPath: string;
  editBasePath: string;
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

export function FinancialRecordsView({
  type,
  title,
  addButtonLabel,
  addPath,
  editBasePath,
}: FinancialRecordsViewProps) {
  const router = useRouter();
  const [searchParams, setSearchParams] = useSearchParams();

  // --- filtros e paginação via query params ---
  const page = Number(searchParams.get('page') ?? '1');
  const perPage = Number(searchParams.get('perPage') ?? '10');
  const filterMonth = Number(
    searchParams.get('month') ?? String(new Date().getUTCMonth() + 1)
  );
  const filterYear = Number(
    searchParams.get('year') ?? String(new Date().getUTCFullYear())
  );
  const filterName = searchParams.get('search') ?? '';
  const orderBy = searchParams.get('orderBy') ?? 'date';
  const order = (searchParams.get('order') ?? 'desc') as 'asc' | 'desc';

  const setParam = useCallback(
    (updates: Record<string, string>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([k, v]) => {
            if (v === '') next.delete(k);
            else next.set(k, v);
          });
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // --- dados ---
  const [rows, setRows] = useState<FinancialRecord[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  // --- seleção ---
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // --- snackbar ---
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // --- dialog duplicar mês ---
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [dupRefMonth, setDupRefMonth] = useState(filterMonth);
  const [dupRefYear, setDupRefYear] = useState(filterYear);
  const [dupTargetMonth, setDupTargetMonth] = useState(
    filterMonth === 12 ? 1 : filterMonth + 1
  );
  const [dupTargetYear, setDupTargetYear] = useState(
    filterMonth === 12 ? filterYear + 1 : filterYear
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await financeAPI.listFinancialRecords({
        page,
        perPage,
        type,
        month: filterMonth,
        year: filterYear,
        search: filterName || undefined,
      });
      setRows(response.items);
      setTotalItems(response.meta.totalItems);
      setSelectedIds([]);
    } catch {
      setRows([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [page, perPage, type, filterMonth, filterYear, filterName]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSort = (id: string) => {
    const nextOrder = orderBy === id && order === 'asc' ? 'desc' : 'asc';
    setParam({ orderBy: id, order: nextOrder });
  };

  const handleSelectAll = () => {
    if (selectedIds.length === rows.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((r) => r.id));
    }
  };

  const handleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleStatusChange = async (id: number, paid: boolean) => {
    try {
      const updated = await financeAPI.patchFinancialRecordStatus(id, paid);
      setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    } catch {
      setSnackbar({ open: true, message: 'Erro ao atualizar status.', severity: 'error' });
    }
  };

  const handleBulkStatusChange = async (paid: boolean) => {
    if (!selectedIds.length) return;
    try {
      await financeAPI.patchManyFinancialRecordStatus(selectedIds, paid);
      setRows((prev) =>
        prev.map((r) => (selectedIds.includes(r.id) ? { ...r, paid } : r))
      );
      setSnackbar({
        open: true,
        message: `${selectedIds.length} lançamento(s) atualizado(s).`,
        severity: 'success',
      });
      setSelectedIds([]);
    } catch {
      setSnackbar({ open: true, message: 'Erro ao atualizar status em lote.', severity: 'error' });
    }
  };

  const handleDuplicate = async () => {
    setDuplicating(true);
    try {
      await financeAPI.duplicateMonth(dupRefYear, dupRefMonth, dupTargetYear, dupTargetMonth);
      setSnackbar({ open: true, message: 'Mês duplicado com sucesso!', severity: 'success' });
      setDuplicateOpen(false);
      loadData();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Erro ao duplicar mês.',
        severity: 'error',
      });
    } finally {
      setDuplicating(false);
    }
  };

  const notFound = !loading && !rows.length;

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>

        <Button
          variant="outlined"
          color="inherit"
          // startIcon={<Iconify icon="solar:copy-bold" />}
          onClick={() => {
            setDupRefMonth(filterMonth);
            setDupRefYear(filterYear);
            setDupTargetMonth(filterMonth === 12 ? 1 : filterMonth + 1);
            setDupTargetYear(filterMonth === 12 ? filterYear + 1 : filterYear);
            setDuplicateOpen(true);
          }}
        >
          Duplicar mês
        </Button>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={() => router.push(addPath)}
        >
          {addButtonLabel}
        </Button>
      </Box>

      <Card>
        <FinancialRecordTableToolbar
          filterName={filterName}
          filterMonth={filterMonth}
          filterYear={filterYear}
          onFilterName={(event) => setParam({ search: event.target.value, page: '1' })}
          onFilterMonth={(event) => setParam({ month: event.target.value, page: '1' })}
          onFilterYear={(event) => setParam({ year: event.target.value, page: '1' })}
        />

        {selectedIds.length > 0 && (
          <Toolbar
            sx={{
              px: 3,
              gap: 1,
              bgcolor: 'action.selected',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
              {selectedIds.length} selecionado(s)
            </Typography>
            <Button
              size="small"
              color="success"
              variant="contained"
              onClick={() => handleBulkStatusChange(true)}
            >
              Marcar como pago
            </Button>
            <Button
              size="small"
              color="warning"
              variant="contained"
              onClick={() => handleBulkStatusChange(false)}
            >
              Marcar como pendente
            </Button>
          </Toolbar>
        )}

        <Scrollbar>
          <TableContainer sx={{ overflow: 'unset' }}>
            <Table sx={{ minWidth: 960 }}>
              <FinancialRecordTableHead
                order={order}
                orderBy={orderBy}
                onSort={handleSort}
                numSelected={selectedIds.length}
                rowCount={rows.length}
                onSelectAll={handleSelectAll}
              />

              <TableBody>
                {rows.map((row) => (
                  <FinancialRecordTableRow
                    key={row.id}
                    row={row}
                    selected={selectedIds.includes(row.id)}
                    onSelect={() => handleSelect(row.id)}
                    onStatusChange={(paid) => handleStatusChange(row.id, paid)}
                    onEdit={() => router.push(`${editBasePath}/${row.id}`, { record: row })}
                  />
                ))}

                <TableEmptyRows
                  height={68}
                  emptyRows={emptyRows(page - 1, perPage, totalItems)}
                />

                {notFound && <TableNoData searchQuery={filterName || 'filtros atuais'} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>

        <TablePagination
          component="div"
          page={page - 1}
          count={totalItems}
          rowsPerPage={perPage}
          onPageChange={(_, newPage) => setParam({ page: String(newPage + 1) })}
          rowsPerPageOptions={[5, 10, 25]}
          onRowsPerPageChange={(event) =>
            setParam({ perPage: event.target.value, page: '1' })
          }
        />
      </Card>

      {/* Dialog duplicar mês */}
      <Dialog open={duplicateOpen} onClose={() => setDuplicateOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Duplicar mês</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Typography variant="subtitle2">Mês de referência</Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Mês"
                value={dupRefMonth}
                onChange={(e) => setDupRefMonth(Number(e.target.value))}
                sx={{ flex: 1 }}
              >
                {monthOptions.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Ano"
                value={dupRefYear}
                onChange={(e) => setDupRefYear(Number(e.target.value))}
                sx={{ flex: 1 }}
              >
                {yearOptions.map((y) => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Typography variant="subtitle2">Mês destino</Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Mês"
                value={dupTargetMonth}
                onChange={(e) => setDupTargetMonth(Number(e.target.value))}
                sx={{ flex: 1 }}
              >
                {monthOptions.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Ano"
                value={dupTargetYear}
                onChange={(e) => setDupTargetYear(Number(e.target.value))}
                sx={{ flex: 1 }}
              >
                {yearOptions.map((y) => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDuplicateOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleDuplicate} disabled={duplicating}>
            {duplicating ? 'Duplicando...' : 'Duplicar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </DashboardContent>
  );
}
