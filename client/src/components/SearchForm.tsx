import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const searchFormSchema = z.object({
  category: z.string().optional(),
  location: z.string().min(1, "Localização é obrigatória"),
  radius: z.string().min(1, "Raio é obrigatório"),
  minRating: z.string().optional(),
  minReviews: z.string().optional(),
  templateName: z.string().optional(),
});

type SearchFormData = z.infer<typeof searchFormSchema>;

interface SearchFormProps {
  onSearch: (data: SearchFormData) => void;
  isLoading?: boolean;
}

const categories = [
  { value: "restaurant", label: "Restaurantes" },
  { value: "hotel", label: "Hotéis" },
  { value: "store", label: "Lojas" },
  { value: "service", label: "Serviços" },
];

const radiusOptions = [
  { value: "5", label: "5 km" },
  { value: "10", label: "10 km" },
  { value: "25", label: "25 km" },
  { value: "50", label: "50 km" },
];

const ratingOptions = [
  { value: "0", label: "Qualquer" },
  { value: "3", label: "3+ estrelas" },
  { value: "4", label: "4+ estrelas" },
  { value: "4.5", label: "4.5+ estrelas" },
];

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const { toast } = useToast();
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);

  const form = useForm<SearchFormData>({
    resolver: zodResolver(searchFormSchema),
    defaultValues: {
      category: "",
      location: "",
      radius: "10",
      minRating: "0",
      minReviews: "",
      templateName: "",
    },
  });

  const handleSubmit = (data: SearchFormData) => {
    onSearch(data);
  };

  const handleSaveTemplate = () => {
    const currentValues = form.getValues();
    if (!currentValues.location) {
      toast({
        title: "Erro",
        description: "Preencha pelo menos a localização antes de salvar o modelo.",
        variant: "destructive",
      });
      return;
    }
    setShowSaveTemplate(true);
  };

  return (
    <Card className="mb-6" data-testid="card-search-form">
      <CardHeader>
        <CardTitle data-testid="text-search-title">Nova Pesquisa</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-category">Categoria</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-location">Localização</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="São Paulo, SP" 
                        {...field} 
                        data-testid="input-location"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="radius"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-radius">Raio (km)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-radius">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {radiusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minRating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-rating">Avaliação Mínima</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-rating">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ratingOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minReviews"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel data-testid="label-reviews">Mín. Reviews</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="10" 
                        {...field} 
                        data-testid="input-reviews"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {showSaveTemplate && (
                <FormField
                  control={form.control}
                  name="templateName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-template-name">Nome do Modelo</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: Restaurantes SP" 
                          {...field} 
                          data-testid="input-template-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <div className="flex justify-between items-center">
              <Button 
                type="button" 
                variant="outline"
                onClick={handleSaveTemplate}
                data-testid="button-save-template"
              >
                <Save className="mr-2 h-4 w-4" />
                Salvar Modelo
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                data-testid="button-search"
              >
                <Search className="mr-2 h-4 w-4" />
                {isLoading ? "Buscando..." : "Buscar Leads"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
