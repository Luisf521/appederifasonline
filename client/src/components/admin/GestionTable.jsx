import React, { useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Componente de tabla de gestión reutilizable
 */
const GestionTable = ({
  title,
  columns,
  data,
  loading = false,
  onAction,
  actions = [],
  emptyMessage = 'No hay datos disponibles'
}) => {
  const [hoveredRow, setHoveredRow] = useState(null);
  
  if (loading) {
    return (
      <div className="bg-dark-card/80 backdrop-blur-sm rounded-2xl border border-dark-border overflow-hidden"
      >
        <div className="p-6 border-b border-dark-border">
          <div className="h-6 w-48 bg-dark-tertiary rounded animate-pulse" />
        </div>
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-dark-tertiary rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-dark-card/80 backdrop-blur-sm rounded-2xl border border-dark-border overflow-hidden transition-all duration-300 hover:border-primary-500/30"
    >
      {/* Header */}
      <div className="p-5 border-b border-dark-border"
      >
        <h3 className="text-lg font-bold text-text-primary tracking-wide"
        >
          {title}
        </h3>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto"
      >
        <table className="w-full">
          <thead>
            <tr className="bg-dark-tertiary/50"
            >
              {columns.map((col, index) => (
                <th 
                  key={index}
                  className="px-5 py-4 text-left text-xs font-semibold text-text-muted uppercase tracking-wider"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-border"
          >
            {data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr 
                  key={row._id || rowIndex}
                  className="transition-all duration-200"
                  style={{
                    backgroundColor: hoveredRow === rowIndex ? 'rgba(59, 130, 246, 0.05)' : 'transparent'
                  }}
                  onMouseEnter={() => setHoveredRow(rowIndex)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="px-5 py-4"
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td 
                  colSpan={columns.length} 
                  className="px-5 py-8 text-center text-text-secondary"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Actions Footer */}
      {actions.length > 0 && (
        <div className="p-4 border-t border-dark-border flex flex-wrap gap-3"
        >
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
                ${action.variant === 'primary' 
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30 hover:bg-primary-500/30' 
                  : action.variant === 'danger'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                  : action.variant === 'success'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                  : 'bg-dark-tertiary text-text-secondary hover:text-text-primary hover:bg-dark-tertiary/80'
                }
              `}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Badge para estados
 */
export const StatusBadge = ({ status, type = 'default' }) => {
  const variants = {
    default: {
      activo: 'bg-green-500/20 text-green-400 border-green-500/30',
      inactivo: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
      pendiente: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      bloqueado: 'bg-red-500/20 text-red-400 border-red-500/30',
      rechazado: 'bg-red-500/20 text-red-400 border-red-500/30',
    },
    rol: {
      superadmin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      creador: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      comprador: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    },
    rifa: {
      activa: 'bg-green-500/20 text-green-400 border-green-500/30',
      pendiente: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'en espera': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      rechazada: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
  };
  
  const classes = variants[type]?.[status.toLowerCase()] || variants.default.pendiente;
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${classes}`}
    >
      {status}
    </span>
  );
};

/**
 * Botones de acción para tabla
 */
export const ActionButtons = ({ actions }) => (
  <div className="flex items-center gap-2"
  >
    {actions.map((action, index) => (
      <button
        key={index}
        onClick={action.onClick}
        title={action.title}
        className={`
          p-2 rounded-lg transition-all duration-200
          ${action.variant === 'edit' 
            ? 'text-blue-400 hover:bg-blue-500/20' 
            : action.variant === 'delete'
            ? 'text-red-400 hover:bg-red-500/20'
            : action.variant === 'block'
            ? 'text-orange-400 hover:bg-orange-500/20'
            : action.variant === 'approve'
            ? 'text-green-400 hover:bg-green-500/20'
            : 'text-text-secondary hover:text-text-primary hover:bg-dark-tertiary'
          }
        `}
      >
        {action.icon}
      </button>
    ))}
  </div>
);

export default GestionTable;
