/**
 * MÓDULO CORE 04 — Tabla Virtual para 100,000+ Filas sin Trabar el DOM
 * Complejidad de renderizado: O(filas visibles en viewport), no O(N).
 */

export class VirtualTable {
  /**
   * #aquí se conecta con HTML5/CSS: monta un contenedor scrollable con espaciador
   * y desplaza únicamente la ventana visible mediante GPU transform: translateY().
   */
  constructor(container, { rowHeight = 32, overscan = 6, columns = [], getRow = (i) => ({}) } = {}) {
    this.container = container;
    this.rowHeight = rowHeight;
    this.overscan = overscan;
    this.columns = columns;
    this.getRow = getRow;
    this.totalRows = 0;

    this.container.classList.add('vtable');
    this.container.innerHTML = '';

    this.header = document.createElement('div');
    this.header.className = 'vtable__header';
    this.header.innerHTML = columns.map((c) => `<div>${c.label}</div>`).join('');

    this.spacer = document.createElement('div');
    this.spacer.className = 'vtable__spacer';

    this.viewport = document.createElement('div');
    this.viewport.className = 'vtable__viewport';

    this.spacer.appendChild(this.viewport);
    this.container.appendChild(this.header);
    this.container.appendChild(this.spacer);

    this._raf = null;
    this.container.addEventListener('scroll', () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = null;
        this.render();
      });
    }, { passive: true });
  }

  setData(totalRows, getRowFn) {
    this.totalRows = totalRows;
    if (getRowFn) this.getRow = getRowFn;
    this.spacer.style.height = `${this.totalRows * this.rowHeight}px`;
    this.render();
  }

  // #aquí va el algoritmo tal: cálculo de índices visibles [start, end)
  render() {
    const viewH = this.container.clientHeight || 300;
    const scrollTop = this.container.scrollTop;
    const start = Math.max(0, Math.floor(scrollTop / this.rowHeight) - this.overscan);
    const visibleCount = Math.ceil(viewH / this.rowHeight) + 2 * this.overscan;
    const end = Math.min(this.totalRows, start + visibleCount);

    this.viewport.style.transform = `translateY(${start * this.rowHeight}px)`;

    const frag = document.createDocumentFragment();
    for (let i = start; i < end; i++) {
      const rowData = this.getRow(i);
      const rowEl = document.createElement('div');
      rowEl.className = 'vtable__row';
      rowEl.style.height = `${this.rowHeight}px`;
      for (let c = 0; c < this.columns.length; c++) {
        const col = this.columns[c];
        const cell = document.createElement('div');
        cell.textContent = col.format ? col.format(rowData[col.key], i) : String(rowData[col.key] ?? '');
        rowEl.appendChild(cell);
      }
      frag.appendChild(rowEl);
    }
    this.viewport.innerHTML = '';
    this.viewport.appendChild(frag);
  }
}
