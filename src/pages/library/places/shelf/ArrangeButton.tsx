import { ArrowLeftRight } from 'lucide-react';
import { ChoiceToggle } from '@/shared/ui/ChoiceToggle';
import { useArrangingHere } from '@/features/move-books';

// Over the books it arranges (ArrangedSection): arranging them, or done
// with it; a book held on turns it on too
export function ArrangeButton() {
  const arranging = useArrangingHere()!;
  return (
    <ChoiceToggle
      on={arranging.on}
      onChange={arranging.turn}
      icon={<ArrowLeftRight size={14} />}
      label={arranging.on ? 'Done' : 'Arrange'}
    />
  );
}
