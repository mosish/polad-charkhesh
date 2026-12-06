import type { BearingProduct } from '../../domain/product';
import { productEnquiry } from '../../domain/product-enquiry';
import { usePlatform } from './Context';

export default function ProductEnquiry({ product }: { product: BearingProduct }) {
  const { fa } = usePlatform();
  const copy = productEnquiry(product, fa);
  return <section className="product-enquiry-guide">
    <h2>{copy.title}</h2>
    {copy.readingNote && <div><h3>{copy.readingTitle}</h3><p>{copy.readingNote}</p></div>}
    <ul>{copy.steps.map(step => <li key={step}>{step}</li>)}</ul>
    <p>{copy.sourceNote}</p>
    <a className="button" href="/#contact">{copy.contact}</a>
  </section>;
}
