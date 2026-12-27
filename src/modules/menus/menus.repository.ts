import { Menu } from "../../model/menu.model";
import { Permission } from "../../model/permission.model";
import { CreateMenuInput, UpdateMenuInput } from "./menus.types";

export const findAllMenus = async () => {
  return Menu.find().sort({ order: 1 }).lean().exec();
};

export const findMenuByPath = async (path: string) => {
  return Menu.findOne({ path }).lean().exec();
};

export const findMenuById = async (id: string) => {
  return Menu.findById(id).lean().exec();
};

export const findPermissionByKey = async (key: string) => {
  return Permission.findOne({ key: key.toLowerCase() }).lean().exec();
};

export const createMenu = async (input: CreateMenuInput) => {
  return Menu.create(input);
};

export const updateMenuById = async (id: string, input: UpdateMenuInput) => {
  return Menu.findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after' }).lean().exec();
};