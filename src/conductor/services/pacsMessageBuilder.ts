import { Injectable } from '@nestjs/common';
import { XmlBuilder } from '@liberty-xml-plus/core';
import { Pacs008, Pacs009 } from '@liberty-xml-plus/pacs';

@Injectable()
export class PacsMessageBuilder {
  buildPacs008(data: Record<string, any>): XmlBuilder {
    const message = new Pacs008();
    message.build(data);
    return message.builder;
  }

  buildPacs009(data: Record<string, any>): XmlBuilder {
    const message = new Pacs009();
    message.build(data);
    return message.builder;
  }
}
