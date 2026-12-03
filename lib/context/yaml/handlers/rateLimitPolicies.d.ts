import { YAMLHandler } from '.';
import { ParsedAsset } from '../../../types';
import { RateLimitPolicy } from '../../../tools/auth0/handlers/rateLimitPolicies';
type ParsedRateLimitPolicies = ParsedAsset<'rateLimitPolicies', RateLimitPolicy[]>;
declare const rateLimitPoliciesHandler: YAMLHandler<ParsedRateLimitPolicies>;
export default rateLimitPoliciesHandler;
