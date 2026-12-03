import { YAMLHandler } from '.';
import { ParsedAsset } from '../../../types';
type ParsedClientAuthCredentials = ParsedAsset<'clientAuthCredentials', null>;
declare const clientAuthCredentialsHandler: YAMLHandler<ParsedClientAuthCredentials>;
export default clientAuthCredentialsHandler;
