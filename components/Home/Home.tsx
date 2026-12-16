import { ChakraProvider } from "@chakra-ui/react";
import About from "./About/About";
import Art from "./Art/Art";
import Blog from "./Blog/Blog";
import Course from "./Course/Course";
import Hero from "./Hero/Hero";
import styles from "./Home.module.css";
import Sax from "./Sax/Sax";

export default function HomePage(): JSX.Element {
  return (
    <ChakraProvider>
      <div className={styles.parent}>
        <Hero />
        <div className={styles.pair}>
          <Art />
          <Sax />
        </div>
        <Course />
        <Blog />
        {/* News section hidden for now — re-add <News /> (from ./News/News) to show it again */}
        <About />
      </div>
    </ChakraProvider>
  );
}
