import { FC } from "react";

import { PokemonDataByName } from "@/data";
import { Link, getPokemonFullId } from "@/utils";

import { PokemonIcon } from "./PokemonIcon";

interface IProps {
  name: string;
  label?: string;
}

export const PokemonLink: FC<IProps> = ({ name, label }) => {
  const pokemon = PokemonDataByName[name];
  return (
    <span className="icon-wrapper-inline">
      <PokemonIcon
        pokemon={pokemon}
        size={24}
      />
      {pokemon ? (
        <Link href={`/p/${getPokemonFullId(pokemon)}`}>
          {label ?? (pokemon.formName ? `${pokemon.name}（${pokemon.formName}）` : pokemon.name)}
        </Link>
      ) : null}
    </span>
  );
};
