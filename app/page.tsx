"use client";

import { Card } from "antd";
import { Fragment } from "react";

import logo from "@/assets/images/logo.png";
import { HOME_NAVIGATIONS } from "@/data";
import { Icon, Link } from "@/utils";

import { withPageTheme } from "./layout";

function Home() {
  return (
    <Fragment key="home">
      <section>
        <div className="home-title-block">
          <div className="mb-4">
            <img
              src={logo.src}
              alt="Logo"
              loading="lazy"
              width={64}
              height={64}
              className="mx-auto block"
            />
          </div>
          <h1>宝可梦 Pokopia 数据库</h1>
        </div>
      </section>

      <section>
        <div className="home-navigation">
          {HOME_NAVIGATIONS.map((group) => (
            <Fragment key={group.title}>
              <h2>{group.title}</h2>
              <div className="home-links">
                {group.contents.map((section) => (
                  <Card
                    key={section.title}
                    title={section.title}
                    className="home-link-card"
                  >
                    {section.contents.map((item) => (
                      <Link
                        key={item.path}
                        href={item.path}
                        className="home-link-item"
                      >
                        <Icon
                          name={item.icon}
                          className="home-link-icon"
                        />
                        <div className="home-link-label">{item.label}</div>
                      </Link>
                    ))}
                  </Card>
                ))}
              </div>
            </Fragment>
          ))}
        </div>
      </section>
    </Fragment>
  );
}

export default withPageTheme(Home);
