import { z } from 'zod';
import { customerSchemas } from './customer.schemas';

export type CustomerModel = {
  Address: z.infer<typeof customerSchemas.customerAddressSchema>;
  Detail: z.infer<typeof customerSchemas.customerDetailSchema>;
  FormInput: z.input<typeof customerSchemas.customerFormSchema>;
  FormValues: z.output<typeof customerSchemas.customerFormSchema>;
  ListResponse: z.infer<typeof customerSchemas.customersListResponseSchema>;
  OwnerOption: z.infer<typeof customerSchemas.customerOwnerSchema>;
  OwnerOptionsQuery: z.infer<typeof customerSchemas.ownerOptionsQuerySchema>;
  SearchQuery: z.infer<typeof customerSchemas.customerSearchQuerySchema>;
  StatusFilter: z.infer<typeof customerSchemas.customerStatusFilterSchema>;
  Summary: z.infer<typeof customerSchemas.customerSummarySchema>;
};
