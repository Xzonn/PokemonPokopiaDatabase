import { FC } from "react";

import { LocationDataById } from "@/data";
import { Icon, Link } from "@/utils";

interface IProps {
  id: number;
}

export const LocationLink: FC<IProps> = ({ id }) => {
  const location = LocationDataById[id];
  return (
    <>
      <span className="icon-wrapper-inline">
        <Icon
          name={location?.icon}
          size={24}
        />
        {location ? <Link href={`/location-list#${location.name}`}>{location.name}</Link> : <span>不明</span>}
      </span>
    </>
  );
};
