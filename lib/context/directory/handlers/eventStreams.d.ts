import { DirectoryHandler } from '.';
import { Asset, ParsedAsset } from '../../../types';
type ParsedEventStreams = ParsedAsset<'eventStreams', Asset[]>;
declare const eventStreamsHandler: DirectoryHandler<ParsedEventStreams>;
export default eventStreamsHandler;
