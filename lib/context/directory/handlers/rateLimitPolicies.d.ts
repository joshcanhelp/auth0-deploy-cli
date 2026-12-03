import { DirectoryHandler } from '.';
import { ParsedAsset } from '../../../types';
import { RateLimitPolicy } from '../../../tools/auth0/handlers/rateLimitPolicies';
type ParsedRateLimitPolicies = ParsedAsset<'rateLimitPolicies', RateLimitPolicy[]>;
declare const rateLimitPoliciesHandler: DirectoryHandler<ParsedRateLimitPolicies>;
export default rateLimitPoliciesHandler;
