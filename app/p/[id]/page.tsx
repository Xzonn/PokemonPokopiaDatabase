import { ComponentProps, Fragment, PropsWithChildren } from "react";

import { PokemonDetail, PokemonIcon, PrevNext } from "@/components";
import { PokemonData } from "@/data";
import { getPokemonFullId, renderId } from "@/utils";

import { withPageTheme } from "../../layout";

type PokemonDetailPageProps = PropsWithChildren<{ id: string } & Omit<ComponentProps<typeof PokemonDetail>, "pokemon">>;

const PokemonDetailPage = ({ id, children, ...details }: PokemonDetailPageProps) => {
  const pokemon = PokemonData.find((p) => getPokemonFullId(p) === id)!;

  const prevPokemon = PokemonData.find((p) => p.id === pokemon.id - 1) || PokemonData[PokemonData.length - 1];
  const nextPokemon = PokemonData.find((p) => p.id === pokemon.id + 1) || PokemonData[0];

  return (
    <Fragment key="pokemon">
      <section>
        <div className="header-icon">
          <PokemonIcon
            pokemon={pokemon}
            size={128}
          />
        </div>
        <h1>{pokemon.name}</h1>
        <div className="names">
          <div lang="ja">{pokemon.japanese}</div>
          <div>{pokemon.english}</div>
        </div>
        {pokemon.formName ? <div className="mb-4 text-xl text-gray-600">{pokemon.formName}</div> : null}
        <div className="description">{pokemon?.description || "—"}</div>
      </section>

      <PokemonDetail
        pokemon={pokemon}
        {...details}
      />
      {children}

      <PrevNext
        prev={
          prevPokemon
            ? {
                id: renderId(prevPokemon.index),
                name: prevPokemon.name,
                icon: (
                  <PokemonIcon
                    pokemon={prevPokemon}
                    size={24}
                  />
                ),
                formName: prevPokemon.formName,
                link: `/p/${getPokemonFullId(prevPokemon)}`,
              }
            : null
        }
        next={
          nextPokemon
            ? {
                id: renderId(nextPokemon.index),
                name: nextPokemon.name,
                icon: (
                  <PokemonIcon
                    pokemon={nextPokemon}
                    size={24}
                  />
                ),
                formName: nextPokemon.formName,
                link: `/p/${getPokemonFullId(nextPokemon)}`,
              }
            : null
        }
      />
    </Fragment>
  );
};

export default withPageTheme(PokemonDetailPage);
