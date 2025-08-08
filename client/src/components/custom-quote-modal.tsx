import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { insertQuoteSchema, categories } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

const formSchema = insertQuoteSchema.extend({
  category: z.enum(categories),
});

type FormData = z.infer<typeof formSchema>;

interface CustomQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomQuoteModal({ isOpen, onClose }: CustomQuoteModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
      author: "",
      category: "motivation",
    },
  });

  const createQuoteMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/quotes", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotes"] });
      toast({
        title: "Quote created!",
        description: "Your custom quote has been added successfully.",
      });
      form.reset();
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create quote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createQuoteMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-2xl border-0">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Add Custom Quote
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Share your favorite inspiration with others
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="text" className="text-sm font-medium text-gray-700">
              Quote Text *
            </Label>
            <Textarea
              id="text"
              placeholder="Enter the inspirational quote..."
              className="mt-1 min-h-[100px]"
              {...form.register("text")}
            />
            {form.formState.errors.text && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.text.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="author" className="text-sm font-medium text-gray-700">
              Author *
            </Label>
            <Input
              id="author"
              placeholder="Quote author"
              className="mt-1"
              {...form.register("author")}
            />
            {form.formState.errors.author && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.author.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="category" className="text-sm font-medium text-gray-700">
              Category *
            </Label>
            <Select
              value={form.watch("category")}
              onValueChange={(value) => form.setValue("category", value as any)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.category.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={createQuoteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
              disabled={createQuoteMutation.isPending}
            >
              {createQuoteMutation.isPending ? "Creating..." : "Create Quote"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}