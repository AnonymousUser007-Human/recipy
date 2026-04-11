import {
  CarouselProvider,
  Slide,
  Slider,
  ButtonBack,
  ButtonNext,
  Dot,
} from "pure-react-carousel";
import "pure-react-carousel/dist/react-carousel.es.css";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Flame } from "lucide-react";
import VITE_API_URL from "./env/envKey";

interface TrendingRecipe {
  id?: number;
  title: string;
  description: string;
  image_url: string;
  username: string;
}

interface Props {
  trendings: TrendingRecipe[];
}

const useWindowWidth = () => {
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowWidth;
};

/** Ratio placeholder when not using intrinsic height; overridden by isIntrinsicHeight. */
const slideHeightRatio = (w: number) => {
  if (w < 640) return 130;
  if (w < 1024) return 58;
  return 52;
};

const TrendingRecipes = ({ trendings }: Props) => {
  const { t } = useTranslation();
  const windowWidth = useWindowWidth();
  const multi = trendings.length > 1;

  if (!trendings.length) {
    return null;
  }

  return (
    <section className="w-full" aria-labelledby="trending-heading">
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h2
          id="trending-heading"
          className="section-title inline-flex flex-wrap items-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Flame className="h-5 w-5" strokeWidth={2.25} aria-hidden />
          </span>
          {t("trending_title")}
        </h2>
      </motion.div>

      <CarouselProvider
        naturalSlideWidth={100}
        naturalSlideHeight={slideHeightRatio(windowWidth)}
        totalSlides={trendings.length}
        isPlaying={multi}
        interval={7000}
        step={1}
        playDirection="forward"
        infinite={multi}
        dragEnabled={multi}
        touchEnabled
        visibleSlides={1}
        isIntrinsicHeight
      >
        <div className="panel overflow-hidden p-0 shadow-card ring-1 ring-black/[0.03]">
          <Slider>
            {trendings.map((item, index) => (
              <Slide index={index} key={item.id ?? `${item.image_url}-${index}`}>
                <article className="grid min-h-[min(20rem,72vw)] lg:min-h-[19rem] lg:grid-cols-[1.2fr_1fr]">
                  <div className="relative min-h-[13rem] bg-stone-200 lg:min-h-[19rem]">
                    <img
                      src={`${VITE_API_URL}/api/images/${item.image_url}`}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent lg:hidden"
                      aria-hidden
                    />
                  </div>

                  <div className="flex flex-col justify-center border-t border-border bg-surface px-6 py-8 sm:px-8 sm:py-10 lg:border-l lg:border-t-0 lg:px-10 lg:py-11">
                    <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-[1.65rem]">
                      {item.title || item.description}
                    </h3>
                    {item.title && item.description ? (
                      <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted sm:text-[15px]">
                        {item.description}
                      </p>
                    ) : null}
                    <p className="mt-5 text-sm">
                      <span className="font-medium text-muted">{t("by")}</span>{" "}
                      <span className="font-semibold text-ink">{item.username}</span>
                    </p>
                    {item.id != null ? (
                      <Link
                        to={`/recipe/${item.id}`}
                        className="btn-primary mt-8 w-fit px-6"
                      >
                        {t("learn_more")}
                      </Link>
                    ) : null}
                  </div>
                </article>
              </Slide>
            ))}
          </Slider>

          {multi && (
            <div className="flex items-center justify-between gap-4 border-t border-border bg-paper/90 px-4 py-3.5 sm:px-6">
              <ButtonBack
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-sm transition hover:bg-white hover:shadow disabled:pointer-events-none disabled:opacity-35"
                aria-label={t("carousel_previous")}
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2} />
              </ButtonBack>

              <div
                className="trending-carousel flex flex-1 flex-wrap items-center justify-center gap-2.5"
                role="tablist"
                aria-label={t("trending_title")}
              >
                {trendings.map((_, i) => (
                  <Dot key={i} slide={i} className="cursor-pointer" disabled={false} />
                ))}
              </div>

              <ButtonNext
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-sm transition hover:bg-white hover:shadow disabled:pointer-events-none disabled:opacity-35"
                aria-label={t("carousel_next")}
              >
                <ChevronRight className="h-5 w-5" strokeWidth={2} />
              </ButtonNext>
            </div>
          )}
        </div>
      </CarouselProvider>
    </section>
  );
};

export default TrendingRecipes;
