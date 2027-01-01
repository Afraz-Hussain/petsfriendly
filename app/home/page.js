import CagesSection from "./cageView";
import ContactCTA from "./ContactCTA";
import HomeView from "./HomeView";
import ProductSlider from "./ProductSlider";
import ProductView from "./ProductView";
import Services from "./Services";

export default function Home() {
  return (
    <div>
      <HomeView />
      <ProductView />
      <CagesSection/>
      <ContactCTA/>
      <Services/>
      <ProductSlider/>
    </div>
  )
}
