import fs from "fs";
import { ClientTree, ClientTreeNodeDict } from "./interfaces";

const ROOT_ID = process.argv[2];
const PATH = process.argv[3];

const TREE_NODES: ClientTree = require(PATH);

function cullNodesAllInOne(allNodes: ClientTreeNodeDict): ClientTreeNodeDict {
    let output: ClientTreeNodeDict = {};
    let branches: string[] = [ROOT_ID];
    while (branches.length > 0) {
        let id = branches[0];
        let node = allNodes[id];
        output[id] = node;
        branches.splice(0, 1);
        if (node.connections["Father"]) branches.push(node.connections["Father"]);
        if (node.connections["Mother"]) branches.push(node.connections["Mother"]);
    }
    return output;
}

function listLabels(nodes: ClientTreeNodeDict): string[] {
    let keys = Object.keys(nodes);
    let output = new Array();
    for (let key of keys) {
        let node = nodes[key];
        output.push(`${node.id} [label = <${node.id}>];`);
    }
    return output;
}

function listConnections(nodes: ClientTreeNodeDict): string[] {

    let keys = Object.keys(nodes);
    let output = new Array();
    for (let key of keys) {
        let node = nodes[key];
        let mother = node.connections["Mother"];
        let father = node.connections["Father"];
        if (father || mother) {
            output.push(`{ ${mother || ""} ${father || ""} } -- ${node.id};`);
        }
    }
    return output;

}


function generateAllInOneTree(allNodes: ClientTreeNodeDict): string {
    let nodes = cullNodesAllInOne(allNodes);
    return `graph {

    rankdir = "TB";
    node [shape = "plaintext"];

    // LABELS //

    ${listLabels(nodes).join("\n    ")}

    // CONNECTIONS //
    
    ${listConnections(nodes).join("\n    ")}

}\n`;
}

console.log(TREE_NODES.nodes);

let dotFile = generateAllInOneTree(TREE_NODES.nodes);

fs.writeFileSync("tree.dot", dotFile);
