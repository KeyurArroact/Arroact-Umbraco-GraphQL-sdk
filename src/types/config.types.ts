import { Environment } from './environment.types';

export interface SdkConfig {
  environment: Environment;
  graphqlUrl: string;
  mediaUrl?: string;
  apiKey?: string;
  rootContentId?: string;
  enableLogging?: boolean;
  enableCache?: boolean;
}
