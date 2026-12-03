import { YAMLHandler } from '.';
import { Asset, ParsedAsset } from '../../../types';
type ParsedEventStreams = ParsedAsset<'eventStreams', Asset[]>;
declare const eventStreamsHandler: YAMLHandler<ParsedEventStreams>;
export default eventStreamsHandler;
