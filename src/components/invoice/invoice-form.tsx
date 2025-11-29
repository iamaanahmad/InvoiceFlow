'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, useTransition } from 'react';
import {
  CalendarIcon,
  PlusCircle,
  Trash2,
  Sparkles,
  LoaderCircle,
} from 'lucide-react';
import { cn, formatCurrency, formatDate, debounce } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { createInvoiceAction, updateInvoiceAction } from '@/app/actions';
import { smartInvoiceItemCompletion } from '@/ai/flows/smart-invoice-item-completion';
import type { Client, Invoice, LineItem } from '@/lib/types';
import { toast } from '@/hooks/use-toast';

const lineItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, 'Description is required.'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be positive.'),
  unitPrice: z.coerce.number().min(0, 'Price must be non-negative.'),
});

const invoiceFormSchema = z.object({
  clientId: z.string().min(1, 'Client is required.'),
  issueDate: z.date(),
  dueDate: z.date(),
  status: z.enum(['paid', 'unpaid', 'overdue', 'partially-paid']),
  lineItems: z.array(lineItemSchema).min(1, 'At least one line item is required.'),
  taxRate: z.coerce.number().min(0).max(100),
  discount: z.coerce.number().min(0),
});

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

type Suggestion = {
  description: string;
  amount: number;
};

type InvoiceFormProps = {
  clients: Client[];
  pastItems: { description: string; amount: number }[];
  initialData?: Invoice;
};

export function InvoiceForm({
  clients,
  pastItems,
  initialData,
}: InvoiceFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] =
    useState<number | null>(null);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: initialData
      ? {
          clientId: initialData.client.id,
          issueDate: new Date(initialData.issueDate),
          dueDate: new Date(initialData.dueDate),
          status: initialData.status,
          lineItems: initialData.lineItems,
          taxRate: initialData.taxRate,
          discount: initialData.discount,
        }
      : {
          clientId: '',
          issueDate: new Date(),
          dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
          status: 'unpaid',
          lineItems: [{ description: '', quantity: 1, unitPrice: 0 }],
          taxRate: 8,
          discount: 0,
        },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lineItems',
  });

  const watchLineItems = form.watch('lineItems');
  const watchTaxRate = form.watch('taxRate');
  const watchDiscount = form.watch('discount');

  const subtotal = watchLineItems.reduce(
    (acc, item) => acc + (item.quantity || 0) * (item.unitPrice || 0),
    0
  );
  const taxAmount = subtotal * (watchTaxRate / 100);
  const total = subtotal + taxAmount - watchDiscount;

  const onSubmit = (data: InvoiceFormValues) => {
    const selectedClient = clients.find((c) => c.id === data.clientId);
    if (!selectedClient) return;

    const invoiceData = {
      client: selectedClient,
      issueDate: data.issueDate.toISOString().split('T')[0],
      dueDate: data.dueDate.toISOString().split('T')[0],
      status: data.status,
      lineItems: data.lineItems.map((item) => ({
        ...item,
        id: item.id || `li-${Math.random()}`,
      })),
      taxRate: data.taxRate,
      discount: data.discount,
    };

    startTransition(async () => {
      try {
        if (initialData) {
          await updateInvoiceAction(initialData.id, invoiceData);
          toast({ title: 'Invoice Updated', description: 'The invoice has been successfully updated.' });
        } else {
          await createInvoiceAction(invoiceData);
          toast({ title: 'Invoice Created', description: 'The new invoice has been successfully created.' });
        }
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Something went wrong. Please try again.',
        });
      }
    });
  };

  const handleDescriptionChange = useCallback(
    debounce(async (value: string, index: number) => {
      if (value.length > 2) {
        setIsAiLoading(true);
        setActiveSuggestionIndex(index);
        try {
          const result = await smartInvoiceItemCompletion({
            invoiceItems: pastItems,
            currentItemDescription: value,
          });
          setSuggestions(result.suggestions);
        } catch (error) {
          console.error('AI completion failed:', error);
          setSuggestions([]);
        } finally {
          setIsAiLoading(false);
        }
      } else {
        setSuggestions([]);
        setActiveSuggestionIndex(null);
      }
    }, 300),
    [pastItems]
  );

  const applySuggestion = (suggestion: Suggestion, index: number) => {
    form.setValue(`lineItems.${index}.description`, suggestion.description);
    form.setValue(`lineItems.${index}.unitPrice`, suggestion.amount);
    setSuggestions([]);
    setActiveSuggestionIndex(null);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <FormField
                control={form.control}
                name="clientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a client" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name}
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
                name="issueDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Issue Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              formatDate(field.value.toISOString())
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Due Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              formatDate(field.value.toISOString())
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="unpaid">Unpaid</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                        <SelectItem value="partially-paid">Partially Paid</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Line Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50%]">Description</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fields.map((field, index) => (
                  <TableRow key={field.id}>
                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.description`}
                        render={({ field }) => (
                          <FormItem className="relative">
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Item description"
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleDescriptionChange(e.target.value, index);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                            {activeSuggestionIndex === index &&
                              (isAiLoading || suggestions.length > 0) && (
                                <div className="absolute z-10 w-full mt-1 bg-popover border rounded-md shadow-lg">
                                  {isAiLoading ? (
                                    <div className="p-3 text-sm text-muted-foreground flex items-center gap-2">
                                      <LoaderCircle className="h-4 w-4 animate-spin" />{' '}
                                      Thinking...
                                    </div>
                                  ) : (
                                    <ul className="py-1">
                                      <li className="px-3 py-1 text-xs font-semibold text-muted-foreground flex items-center gap-2">
                                        <Sparkles className="h-4 w-4 text-accent" />
                                        Suggestions
                                      </li>
                                      {suggestions.map((s, i) => (
                                        <li
                                          key={i}
                                          className="px-3 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground"
                                          onClick={() =>
                                            applySuggestion(s, index)
                                          }
                                        >
                                          {s.description} -{' '}
                                          {formatCurrency(s.amount)}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              )}
                          </FormItem>
                        )}
                      />
                    </TableCell>
                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="number" {...field} placeholder="1" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </TableCell>
                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.unitPrice`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="number" {...field} placeholder="0.00" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(
                        watchLineItems[index].quantity *
                          watchLineItems[index].unitPrice
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        disabled={fields.length <= 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={4} className="text-right">Subtotal</TableCell>
                  <TableCell className="text-right">{formatCurrency(subtotal)}</TableCell>
                  <td></td>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3}>
                    <FormField
                      control={form.control}
                      name="taxRate"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2 space-y-0">
                          <FormLabel>Tax Rate (%)</FormLabel>
                          <FormControl>
                            <Input type="number" className="w-24" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  <TableCell className="text-right">Tax</TableCell>
                  <TableCell className="text-right">{formatCurrency(taxAmount)}</TableCell>
                  <td></td>
                </TableRow>
                 <TableRow>
                  <TableCell colSpan={3}>
                    <FormField
                      control={form.control}
                      name="discount"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2 space-y-0">
                          <FormLabel>Discount</FormLabel>
                          <FormControl>
                            <Input type="number" className="w-24" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  <TableCell className="text-right">Discount</TableCell>
                  <TableCell className="text-right text-red-500">-{formatCurrency(watchDiscount)}</TableCell>
                  <td></td>
                </TableRow>
                <TableRow className="text-lg font-bold">
                  <TableCell colSpan={4} className="text-right">Total</TableCell>
                  <TableCell className="text-right">{formatCurrency(total)}</TableCell>
                  <td></td>
                </TableRow>
              </TableFooter>
            </Table>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                append({ description: '', quantity: 1, unitPrice: 0 })
              }
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending
              ? 'Saving...'
              : initialData
              ? 'Save Changes'
              : 'Create Invoice'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
