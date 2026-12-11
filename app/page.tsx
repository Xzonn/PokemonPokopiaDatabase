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
          <h2>站内导航</h2>
          <div className="home-links">
            {HOME_NAVIGATIONS[0].contents[0].contents.map((item) => (
              <Card key={item.path}>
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
              </Card>
            ))}
          </div>
          <h2>站外导航</h2>
          <div className="home-links">
            {HOME_NAVIGATIONS[1].contents.map((section) => (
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
        </div>
      </section>
    </Fragment>
  );
}

export default withPageTheme(Home);
