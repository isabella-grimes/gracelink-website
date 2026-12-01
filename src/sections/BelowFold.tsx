import { Footer } from '../components/Footer';
import { About } from './About';
import { Companies } from './Companies';
import { Contact } from './Contact';
import { IATA } from './IATA';
import { Partners } from './Partners';
import { WhyUs } from './WhyUs';

/**
 * Everything below the hero, in its own chunk: the hero paints and becomes
 * interactive first, the rest mounts in a separate (shorter) task.
 */
export default function BelowFold() {
  return (
    <>
      <About />
      <Companies />
      <IATA />
      <Partners />
      <WhyUs />
      <Contact />
    </>
  );
}

export { Footer };
