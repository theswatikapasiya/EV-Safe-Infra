import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function FinalCTA() {
  return (
    <section className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35 }}
          className="rounded-xl border border-border bg-background px-6 py-12 text-center sm:px-12 sm:py-16"
        >
          <h2 className="mx-auto max-w-2xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            The future of charging requires trusted infrastructure.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-secondary-foreground">
            Bring charging operations, infrastructure visibility, and security
            awareness together with EVSafeInfra.
          </p>

          <div className="mt-8 flex justify-center">
            <Button asChild size="lg">
              <a href="#platform">
                <span>Explore EVSafeInfra</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

