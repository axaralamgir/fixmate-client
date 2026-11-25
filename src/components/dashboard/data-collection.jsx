"use client";

import { Inbox, Loader2 } from "lucide-react";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/**
 * One data set, two layouts: a compact table on desktop and labelled cards on
 * mobile. Columns own their rendering so badges, selects and actions work in
 * both layouts without duplicating each manager's markup.
 */
export default function DataCollection({
  columns = [],
  data = [],
  rowKey,
  loading = false,
  emptyTitle = "Nothing to show",
  emptyDescription,
  renderCardHeader,
  renderCardFooter,
  className,
}) {
  const mobileColumns = columns.filter((column) => !column.tableOnly);
  const keyFor = (row, index) =>
    rowKey ? rowKey(row, index) : row?.id ?? row?._id ?? index;

  const cell = (column, row) =>
    column.render ? column.render(row) : (row?.[column.key] ?? "—");

  if (loading) {
    return (
      <Card className={cn("items-center py-12 text-sm text-muted-foreground", className)}>
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        <p>Loading records...</p>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card className={cn("items-center py-12 text-center", className)}>
        <Inbox className="size-8 text-primary" aria-hidden="true" />
        <h2 className="font-heading text-lg font-semibold">{emptyTitle}</h2>
        {emptyDescription ? (
          <p className="max-w-md px-4 text-sm text-muted-foreground">{emptyDescription}</p>
        ) : null}
      </Card>
    );
  }

  return (
    <>
      <Card className={cn("hidden p-0 md:flex", className)}>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key} className={column.headerClassName}>
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={keyFor(row, index)}>
                {columns.map((column) => (
                  <TableCell key={column.key} className={column.cellClassName}>
                    {cell(column, row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className={cn("grid gap-3 md:hidden", className)}>
        {data.map((row, index) => {
          const footer = renderCardFooter ? renderCardFooter(row) : null;
          return (
          <Card size="sm" key={keyFor(row, index)}>
            <CardHeader>
              {renderCardHeader ? (
                renderCardHeader(row)
              ) : (
                <CardTitle>{cell(mobileColumns[0] ?? { key: "id" }, row)}</CardTitle>
              )}
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                {mobileColumns.slice(1).map((column) => (
                  <div key={column.key} className="flex items-start justify-between gap-4">
                    <dt className="shrink-0 text-xs text-muted-foreground">{column.label}</dt>
                    <dd className="min-w-0 text-right font-medium">{cell(column, row)}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
            {footer ? (
              <CardFooter className="justify-end">{footer}</CardFooter>
            ) : null}
          </Card>
          );
        })}
      </div>
    </>
  );
}
