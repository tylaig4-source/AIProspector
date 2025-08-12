import { useState } from "react";
import { LeadWithStage } from "@shared/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Plus, Star, Download } from "lucide-react";

interface LeadTableProps {
  leads: LeadWithStage[];
  onEnrichSelected: (leadIds: string[]) => void;
  isEnriching?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'processing':
      return 'bg-blue-100 text-blue-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-yellow-100 text-yellow-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return 'Enriquecido';
    case 'processing':
      return 'Processando';
    case 'failed':
      return 'Falhou';
    default:
      return 'Pendente Enriquecimento';
  }
};

const renderStars = (rating: string | null) => {
  if (!rating) return null;
  
  const numRating = parseFloat(rating);
  const fullStars = Math.floor(numRating);
  const hasHalfStar = numRating % 1 !== 0;
  
  return (
    <div className="flex items-center">
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < fullStars
                ? 'fill-current'
                : i === fullStars && hasHalfStar
                ? 'fill-current opacity-50'
                : ''
            }`}
          />
        ))}
      </div>
      <span className="ml-2 text-sm text-gray-500">{rating}</span>
    </div>
  );
};

export default function LeadTable({ leads, onEnrichSelected, isEnriching }: LeadTableProps) {
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(leads.map(lead => lead.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId: string, checked: boolean) => {
    if (checked) {
      setSelectedLeads([...selectedLeads, leadId]);
    } else {
      setSelectedLeads(selectedLeads.filter(id => id !== leadId));
    }
  };

  const handleEnrichSelected = () => {
    if (selectedLeads.length > 0) {
      onEnrichSelected(selectedLeads);
      setSelectedLeads([]);
    }
  };

  return (
    <Card data-testid="card-lead-table">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle data-testid="text-results-title">Resultados da Pesquisa</CardTitle>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600" data-testid="text-results-count">
              {leads.length} leads encontrados
            </span>
            <Button 
              onClick={handleEnrichSelected}
              disabled={selectedLeads.length === 0 || isEnriching}
              className="bg-accent hover:bg-accent/90"
              data-testid="button-enrich-selected"
            >
              <Download className="mr-2 h-4 w-4" />
              {isEnriching ? 'Enriquecendo...' : 'Enriquecer Selecionados'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedLeads.length === leads.length && leads.length > 0}
                    onCheckedChange={handleSelectAll}
                    data-testid="checkbox-select-all"
                  />
                </TableHead>
                <TableHead data-testid="header-name">Nome</TableHead>
                <TableHead data-testid="header-category">Categoria</TableHead>
                <TableHead data-testid="header-location">Localização</TableHead>
                <TableHead data-testid="header-rating">Avaliação</TableHead>
                <TableHead data-testid="header-status">Status</TableHead>
                <TableHead data-testid="header-actions">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500" data-testid="text-no-results">
                    Nenhum lead encontrado. Execute uma pesquisa para visualizar resultados.
                  </TableCell>
                </TableRow>
              ) : (
                leads.map((lead) => (
                  <TableRow 
                    key={lead.id} 
                    className="hover:bg-gray-50"
                    data-testid={`row-lead-${lead.id}`}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedLeads.includes(lead.id)}
                        onCheckedChange={(checked) => handleSelectLead(lead.id, checked as boolean)}
                        data-testid={`checkbox-lead-${lead.id}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500 text-xs font-medium">
                              {lead.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900" data-testid={`text-lead-name-${lead.id}`}>
                            {lead.name}
                          </div>
                          <div className="text-sm text-gray-500" data-testid={`text-lead-address-${lead.id}`}>
                            {lead.address}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-gray-900" data-testid={`text-lead-category-${lead.id}`}>
                      {lead.category || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500" data-testid={`text-lead-location-${lead.id}`}>
                      {lead.location || '-'}
                    </TableCell>
                    <TableCell data-testid={`rating-lead-${lead.id}`}>
                      {renderStars(lead.rating)}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={getStatusColor(lead.enrichmentStatus || 'pending')}
                        data-testid={`status-lead-${lead.id}`}
                      >
                        {getStatusText(lead.enrichmentStatus || 'pending')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm" data-testid={`button-view-${lead.id}`}>
                          <Eye className="h-4 w-4 text-secondary" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-add-${lead.id}`}>
                          <Plus className="h-4 w-4 text-accent" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
