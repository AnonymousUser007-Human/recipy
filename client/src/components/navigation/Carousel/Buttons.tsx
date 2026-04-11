import { useTranslation } from "react-i18next";
import { ButtonBack, ButtonNext } from "pure-react-carousel";

type Props = {
  dataLenght: number;
};

const ButtonCarousel = ({ dataLenght }: Props) => {
  const { t } = useTranslation();
  return (
    <>
      {dataLenght > 6 && (
        <div className="mt-8 flex w-full justify-center gap-4">
          <div className="rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-paper">
            <ButtonBack>{t("back")}</ButtonBack>
          </div>
          <div className="rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-paper">
            <ButtonNext>{t("next")}</ButtonNext>
          </div>
        </div>
      )}
    </>
  );
};

export default ButtonCarousel;
