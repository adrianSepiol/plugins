# Matrix Chart Panel

A Perses panel plugin that renders a 2D matrix: one series label becomes the rows,
another becomes the columns, and each cell shows a value — reduced from the series'
data points via a calculation (`last`, `mean`, …) — colored by value mappings.

Typical use cases: cross-cluster connectivity, site-to-site latency, or
service-to-service error-rate grids, where neither axis is time.

## Options

| Option        | Description                                                        |
| ------------- | ------------------------------------------------------------------ |
| `rowLabel`    | Series label whose distinct values become the matrix rows.         |
| `columnLabel` | Series label whose distinct values become the matrix columns.      |
| `calculation` | Reduces each series' data points to a single cell value.           |
| `showValues`  | When true, renders the (mapped) value inside each cell.            |
| `mappings`    | Maps cell values to a display value and color (e.g. `1 → green`).  |

## Example

A `probe_success` query exposing `source_cluster` and `target_cluster` labels with a
`1`/`0` value renders a connectivity grid when configured with
`rowLabel: source_cluster`, `columnLabel: target_cluster`, and value mappings
`1 → green`, `0 → red`.
