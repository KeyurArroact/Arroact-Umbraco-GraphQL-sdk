export interface WhereInput {
  propertyKey?: string;
  propertyValue?: string;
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
}
