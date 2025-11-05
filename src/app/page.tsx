// @ts-nocheck
"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Button,
  Modal,
  Checkbox,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Paper,
  Typography,
  TableSortLabel,
  TablePagination,
} from "@mui/material";
import Papa from "papaparse";
import { saveAs } from "file-saver";

type RowData = {
  [key: string]: string | number;
};

const defaultData = [
  { Name: "Himanshu", Email: "himanshu@example.com", Age: 21, Role: "Developer" },
  { Name: "Aarav", Email: "aarav@example.com", Age: 22, Role: "Designer" },
  { Name: "Priya", Email: "priya@example.com", Age: 25, Role: "Manager" },
  { Name: "Rohit", Email: "rohit@example.com", Age: 27, Role: "Tester" },
  { Name: "Kiran", Email: "kiran@example.com", Age: 30, Role: "HR" },
  { Name: "Neha", Email: "neha@example.com", Age: 24, Role: "Intern" },
  { Name: "Raj", Email: "raj@example.com", Age: 29, Role: "Lead" },
  { Name: "Simran", Email: "simran@example.com", Age: 21, Role: "Designer" },
  { Name: "Manav", Email: "manav@example.com", Age: 28, Role: "Developer" },
  { Name: "Isha", Email: "isha@example.com", Age: 26, Role: "Tester" },
  { Name: "Kabir", Email: "kabir@example.com", Age: 23, Role: "Intern" },
];

const defaultColumns = ["Name", "Email", "Age", "Role"];

export default function HomePage() {
  const [rows, setRows] = useState<RowData[]>(defaultData);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("tableRows");
      if (saved) setRows(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("tableRows", JSON.stringify(rows));
    }
  }, [rows]);

  const [columns, setColumns] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("columns");
      return saved ? JSON.parse(saved) : defaultColumns;
    }
    return defaultColumns;
  });

  const [visibleCols, setVisibleCols] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("visibleCols");
      return saved
        ? JSON.parse(saved)
        : defaultColumns.reduce((acc, col) => ({ ...acc, [col]: true }), {});
    }
    return defaultColumns.reduce((acc, col) => ({ ...acc, [col]: true }), {});
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("columns", JSON.stringify(columns));
    }
  }, [columns]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("visibleCols", JSON.stringify(visibleCols));
    }
  }, [visibleCols]);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [newCol, setNewCol] = useState("");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [orderBy, setOrderBy] = useState<string>("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredRows = useMemo(() => {
    let filtered = rows.filter((r: Record<string, any>) =>
      Object.values(r).some((val) =>
        String(val).toLowerCase().includes(search.toLowerCase())
      )
    );

    if (orderBy) {
      filtered.sort((a, b) => {
        if (a[orderBy] < b[orderBy]) return order === "asc" ? -1 : 1;
        if (a[orderBy] > b[orderBy]) return order === "asc" ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [rows, search, order, orderBy]);

  const handleSort = (column: string) => {
    const isAsc = orderBy === column && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(column);
  };

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);

  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => setRows(result.data as RowData[]),
      error: () => alert("Invalid CSV format!"),
    });
  };

  const handleExport = () => {
    const visibleData = rows.map((r) =>
      Object.keys(r)
        .filter((col) => visibleCols[col])
        .reduce((acc, col) => ({ ...acc, [col]: r[col] }), {})
    );
    const csv = Papa.unparse(visibleData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "data.csv");
  };

  // ➕ Add New Column
  const handleAddColumn = () => {
    if (!newCol.trim()) return;
    setColumns([...columns, newCol]);
    setVisibleCols({ ...visibleCols, [newCol]: true });
    setRows(rows.map((r) => ({ ...r, [newCol]: "" })));
    setNewCol("");
  };

  return (
    <Box p={4}>
      <Typography variant="h4" gutterBottom>
        📊 Dynamic Data Table Manager
      </Typography>

      <Box display="flex" gap={2} mb={2} flexWrap="wrap">
        <TextField
          label="Search"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button variant="contained" onClick={() => setModalOpen(true)}>
          Manage Columns
        </Button>
        <Button variant="contained" component="label">
          Import CSV
          <input type="file" hidden accept=".csv" onChange={handleImport} />
        </Button>
        <Button variant="outlined" onClick={handleExport}>
          Export CSV
        </Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col: string) => (
                visibleCols[col] && (
                  <TableCell key={col}>
                    <TableSortLabel
                      active={orderBy === col}
                      direction={orderBy === col ? order : "asc"}
                      onClick={() => handleSort(col)}
                    >
                      {col}
                    </TableSortLabel>
                  </TableCell>
                )
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, i) => (
                <TableRow key={i}>
                  {columns.map(
                    (col) =>
                      visibleCols[col] && (
                        <TableCell key={col}>
                          <TextField
                            variant="standard"
                            value={row[col]}
                            onChange={(e) => {
                              const newRows = [...rows];
                              newRows[i][col] = e.target.value;
                              setRows(newRows);
                            }}
                            InputProps={{
                              disableUnderline: true,
                            }}
                          />
                        </TableCell>
                      )
                  )}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={filteredRows.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 20]}
      />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <Box
          sx={{
            p: 4,
            backgroundColor: "white",
            width: 400,
            mx: "auto",
            mt: "10%",
            borderRadius: 2,
            boxShadow: 3,
          }}
        >
          <Typography variant="h6" mb={2}>
            Manage Columns
          </Typography>
          {columns.map((col: string) =>
          (
            <FormControlLabel
              key={col}
              control={
                <Checkbox
                  checked={visibleCols[col]}
                  onChange={(e) =>
                    setVisibleCols({ ...visibleCols, [col]: e.target.checked })
                  }
                />
              }
              label={col}
            />
          ))}
          <Box display="flex" mt={2} gap={1}>
            <TextField
              label="New Column"
              value={newCol}
              onChange={(e) => setNewCol(e.target.value)}
              fullWidth
            />
            <Button onClick={handleAddColumn} variant="contained">
              Add
            </Button>
          </Box>
          <Box mt={3} textAlign="right">
            <Button variant="outlined" onClick={() => setModalOpen(false)}>
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
