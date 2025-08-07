import express, { Application, Request, Response } from "express";
import mongoose, { model, Schema } from "mongoose";

const app: Application = express();

const port = 2050;

app.use(express.json());

mongoose
  .connect("mongodb://localhost:27017/usersdb")
  .then(() => {
    console.log("working db");
  })
  .catch((err: any) => {
    console.log("an error occurred", err.message);
  });

interface Iuser {
  name: string;
  email: string;
  password: string;
}

const userSchema = new Schema<Iuser>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

const user = model<Iuser>("myusers", userSchema);

app.get("/users", async (req: Request, res: Response) => {
  try {
    const getAllUsers = await user.find();
    res
      .status(200)
      .json({ message: "users gotten succesfully", data: getAllUsers });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.get("/get-one-user/:id", async (req: Request, res: Response) => {
  try {
    const getAUser = await user.findById(req.params.id);
    if (!getAUser) {
      res.status(404).json({ message: "user not found" });
    }
    res
      .status(200)
      .json({ message: "users gotten succesfully", data: getAUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.post("/createUser", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const checkuserExist = await user.findOne({ email });

    if (checkuserExist) {
      return res.status(400).json({ message: "user already exist" });
    }
    const createUser = await user.create({ name, email, password });
    res
      .status(201)
      .json({ message: "user created successfully", data: createUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as Pick<Iuser, "email" | "password">;

    const checkLogin = await user.findOne({ email });

    if (!checkLogin || checkLogin.password !== password) {
      return res.status(401).json({ message: "invalid email or password" });
    }

    res
      .status(200)
      .json({
        message: "Login successful",
        name: checkLogin.name,
        email: checkLogin.email,
        _id: checkLogin._id,
      });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.patch("/update-user/:id", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body as Partial<Iuser>;
    const updateUser = await user.findByIdAndUpdate(
      req.params.id,
      { name, email, password },
      { new: true }
    );

    if (!updateUser) {
      return res.status(404).json({ message: "user not found" });
    }
    res.status(200).json({ message: "user updated sucessfully", updateUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/delete-User/:id", async (req: Request, res: Response) => {
  try {
    const findUserToDelete = await user.findByIdAndDelete(req.params.id);
    if (!findUserToDelete) {
      return res.status(404).json({ message: "user not found" });
    }
    res.status(200).json({ message: "user delete sucessfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/delete-every", async (req: Request, res: Response) => {
  try {
    await user.deleteMany();
    res.status(200).json({ message: "All users deletes sucessfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.listen(port, () => {
  console.log(`server is listening to http://localhost:${port}`);
});
