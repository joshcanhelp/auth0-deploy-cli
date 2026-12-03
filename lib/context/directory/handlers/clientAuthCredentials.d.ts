import { DirectoryHandler } from '.';
import { ParsedAsset } from '../../../types';
type ParsedClientAuthCredentials = ParsedAsset<'clientAuthCredentials', null>;
declare const clientAuthCredentialsHandler: DirectoryHandler<ParsedClientAuthCredentials>;
export default clientAuthCredentialsHandler;
