import { PensionRefundTool } from './PensionRefundTool';
import { WorldPayTool } from './WorldPayTool';
import type { WorldTool } from './types';

/** ページのデータから、置く計算機を選ぶ */
export const WorldTools = (props: WorldTool) => (props.tool === 'pay' ? <WorldPayTool lang={props.lang} annual={props.annual} /> : <PensionRefundTool lang={props.lang} />);
