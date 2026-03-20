import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { KANBAN_COLUMNS, type Demand, type KanbanStatus } from '@/lib/mockData';
import { Calendar, Paperclip } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface KanbanBoardProps {
  demands: Demand[];
  onDemandsChange: (demands: Demand[]) => void;
}

const columnColors: Record<KanbanStatus, string> = {
  'SITE NOVO': 'bg-kanban-new',
  'EM ANDAMENTO': 'bg-kanban-progress',
  'PRÉVIA ENVIADA': 'bg-kanban-preview',
  'ALTERAÇÕES': 'bg-kanban-changes',
  'INTEGRAÇÕES': 'bg-kanban-integrations',
  'ENTREGUE': 'bg-kanban-delivered',
};

const KanbanBoard = ({ demands, onDemandsChange }: KanbanBoardProps) => {
  const navigate = useNavigate();

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId as KanbanStatus;
    onDemandsChange(
      demands.map((d) => (d.id === draggableId ? { ...d, status: newStatus } : d))
    );
  };

  const getColumnDemands = (status: KanbanStatus) =>
    demands.filter((d) => d.status === status);

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 px-1">
          {KANBAN_COLUMNS.map(({ status }) => {
            const items = getColumnDemands(status);
            return (
              <div key={status} className="kanban-column">
                <div className="flex items-center gap-2 mb-4">
                  <span className={`w-2.5 h-2.5 rounded-full ${columnColors[status]}`} />
                  <h3 className="text-sm font-semibold uppercase tracking-wide">{status}</h3>
                  <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {items.length}
                  </span>
                </div>

                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[120px] transition-colors rounded-lg ${snapshot.isDraggingOver ? 'bg-primary/5' : ''
                        }`}
                    >
                      {items.map((demand, index) => (
                        <Draggable key={demand.id} draggableId={demand.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`kanban-card ${snapshot.isDragging ? 'shadow-2xl shadow-primary/20 rotate-2' : ''}`}
                              onClick={() => navigate(`/demanda/${demand.id}`, { state: { demand } })}
                            >
                              <h4 className="font-semibold text-sm mb-2">{demand.clientName}</h4>
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Paperclip className="w-3 h-3" />
                                  <span>{demand.attachments}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  <span>{new Date(demand.submittedAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </>
  );
};

export default KanbanBoard;
