"use client";
import { ArrowRightIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import React from "react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { useMenuState } from "../../hooks/useMenuState";
import { AvailableIcons } from "../../types/icon";
import {
  NavMenuColumn,
  NavMenuColumnGroup,
  NavMenuColumnGroupItem,
  Sidebar,
  ViewAll,
} from "../../types/megamenu";
import { FOCUS_RING, ICON_IMAGE_SIZES } from "../../util/constants";
import { cx } from "../../util/cx";
import { MegaIcon } from "../MegaIcon";
import SubMenuWidget from "./SubMenuWidget";

export interface SubMenuGroupProps {
  menuColumns: NavMenuColumn[];
  sidebarItems: Sidebar[];
  viewAll?: ViewAll;
}

export const SubMenuGroup: React.FC<SubMenuGroupProps> = ({
  menuColumns,
  sidebarItems,
  viewAll,
}) => {
  return (
    <>
      {/* Columns start at xl, where the desktop menu takes over. Below that this
          renders inside the narrow mobile drawer. */}
      <div className="mx-auto flex max-w-9xl flex-col xl:flex-row">
        <div className="grid gap-x-4 p-4 xl:grow xl:grid-flow-col">
          {menuColumns.map((column, i) => (
            <div key={"column" + i} className="flex grow flex-col gap-y-4">
              {column.menuColumnGroups?.map((item, j) => (
                <MenuItem
                  key={"menuItem" + item.name + i}
                  item={item}
                  viewAll={viewAll}
                  showViewAll={
                    !!column.menuColumnGroups &&
                    i === menuColumns.length - 1 &&
                    j == column.menuColumnGroups.length - 1
                  }
                />
              ))}
            </div>
          ))}
        </div>

        <div className="shrink-0 overflow-x-hidden bg-gray-100 xl:relative xl:w-[350px] xl:before:absolute xl:before:inset-0 xl:before:-z-10 xl:before:w-[1000px] xl:before:bg-gray-50 dark:bg-[#1b1b1b] xl:dark:before:bg-[#151515]">
          <div className="flex flex-col gap-y-2 px-6 pb-8 pt-4">
            {sidebarItems?.map((sideBarItem, i) => (
              <div key={i}>
                <Heading
                  className={clsx(
                    i > 0 && "flex pt-6",
                    "flex items-center gap-3",
                  )}
                >
                  {sideBarItem.name}

                  {(sideBarItem.iconImg || sideBarItem.icon) && (
                    <MegaIcon
                      imgSize="medium"
                      iconImg={sideBarItem.iconImg}
                      iconImgDarkMode={sideBarItem.iconImgDarkMode}
                      className={ICON_IMAGE_SIZES.medium}
                      icon={sideBarItem.icon as AvailableIcons}
                    />
                  )}
                </Heading>
                <div className="flex flex-col gap-y-4">
                  {sideBarItem.items?.map((item, i) => (
                    <SubMenuWidget key={i} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

const Heading: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className, children }) => {
  return (
    <h3
      className={cx(
        "pb-2 pl-2 text-lg font-bold text-ssw-black dark:text-white",
        className,
      )}
    >
      {children}
    </h3>
  );
};

const MenuItem: React.FC<{
  item: NavMenuColumnGroup;
  viewAll?: ViewAll;
  showViewAll: boolean;
}> = ({ item: { name, menuItems }, viewAll, showViewAll }) => {
  return (
    <div key={name} className="flex flex-col pb-4 last:grow">
      <Heading>{name}</Heading>
      <div className="flex flex-col">
        {menuItems?.map((subItem, i) => (
          <LinkItem key={name + i} link={subItem} />
        ))}
      </div>
      {showViewAll && viewAll && (
        <ViewAllLink href={viewAll.url} name={viewAll.name} />
      )}
    </div>
  );
};

const LinkItem: React.FC<{ link: NavMenuColumnGroupItem }> = ({
  link: {
    name,
    url,
    description,
    icon,
    iconImg,
    iconImgDarkMode,
    youtubeLink,
    documentationLink,
  },
}) => {
  const { close } = useMenuState();
  const CustomLink = useLinkComponent();

  return (
    <div>
      <CustomLink
        href={url || ""}
        className={cx(
          "flex items-start gap-x-1 text-ssw-black hover:text-ssw-red dark:text-white dark:hover:text-ssw-light-red",
          description ? "p-4" : "p-2",
          FOCUS_RING,
        )}
        onClick={() => {
          close();
        }}
      >
        {(icon || iconImg) && (
          <div className="flex shrink-0 items-center justify-center text-ssw-red">
            <MegaIcon
              className="h-6 w-6"
              icon={icon as AvailableIcons}
              iconImg={iconImg}
              iconImgDarkMode={iconImgDarkMode}
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <span>
            {name && description ? (
              <>
                <p className="font-bold">{name}</p>
                <p className="mt-1 text-sm font-normal text-ssw-gray dark:text-white/60">
                  {description}
                </p>
              </>
            ) : (
              <p className="pl-2 text-sm font-normal text-ssw-black hover:text-ssw-red dark:text-white dark:hover:text-ssw-light-red">
                {name}
              </p>
            )}
          </span>
        </div>
      </CustomLink>
      <div className="ml-10 flex flex-row gap-x-4 text-sm font-light text-ssw-gray dark:text-white/60">
        {youtubeLink && (
          <CustomLink
            href={youtubeLink}
            className={cx(
              "hover:text-ssw-red dark:hover:text-ssw-light-red",
              FOCUS_RING,
            )}
          >
            YouTube
          </CustomLink>
        )}
        {documentationLink && (
          <CustomLink
            href={documentationLink}
            className={cx(
              "hover:text-ssw-red dark:hover:text-ssw-light-red",
              FOCUS_RING,
            )}
          >
            Docs
          </CustomLink>
        )}
      </div>
    </div>
  );
};

const ViewAllLink: React.FC<{ href?: string; name?: string }> = ({
  name,
  href,
}) => {
  const CustomLink = useLinkComponent();

  const { close } = useMenuState();

  if (!name || !href) {
    return <></>;
  }

  return (
    <div className="flex grow flex-col-reverse items-end self-end pt-4">
      {/* SSW Design System ghost button, small size, with a trailing icon:
          https://design.ssw.com.au/?path=/docs/ui-atoms-button--docs */}
      <CustomLink
        href={href}
        onClick={close}
        className={cx(
          "inline-flex min-h-8 items-center gap-1.5 px-3 py-1 text-sm font-medium text-foreground transition-colors hover:bg-black/8 active:translate-y-px active:bg-black/12 dark:hover:bg-white/8 dark:active:bg-white/12",
          FOCUS_RING,
        )}
      >
        {name}
        <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0" />
      </CustomLink>
    </div>
  );
};

export default SubMenuGroup;
