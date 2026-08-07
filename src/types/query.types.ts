export interface WhereInput {
  propertyKey?: string;
  propertyValue?: string;
  propertyOperator?: 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'STARTS_WITH' | 'ENDS_WITH' | 'GREATER_THAN' | 'LESS_THAN';
}

export interface OrderByPropertyInput {
  propertyKey?: string;
  direction?: 'ASC' | 'DESC';
}

export interface QueryOptions {
  first?: number | null;
  skip?: number | null;
  where?: WhereInput | null;
  orderBy?: 'ASC' | 'DESC' | null;
  orderByProperty?: OrderByPropertyInput | null;
  culture?: string | null;
}