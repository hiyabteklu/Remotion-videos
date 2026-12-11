import {Composition} from "remotion";
import {Promo} from "./Promo";
import props from "../props.json";

export const Root = () => {
  return (
    <Composition
      id="Promo"
      component={Promo}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={props}
    />
  );
};
