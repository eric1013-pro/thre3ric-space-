// 키트 파일은 그대로 두고, 키트가 내보낸 조율 값만 살짝 바꿔요.
// GlassSelect(정렬 고르기 등)의 "늘어나며 열리는" 움직임을 아주 조금만 빠르게: 약 12%
import { GOOEY } from '@/components/liquid-glass/engine'

GOOEY.openSpeed = 12.3   // 11
GOOEY.closeSpeed = 29    // 26
GOOEY.snapSpeed = 6.2    // 5.6
GOOEY.itemsGap = 0.052   // 0.06
GOOEY.itemsFade = 0.2    // 0.22
